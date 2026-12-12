import { PDFDocument } from 'pdf-lib';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/server', async () => {
	const { readFile } = await import('node:fs/promises');
	let readCount = 0;
	const assets = [
		await readFile('src/lib/server/pdf/amigo-fraterno/assets/NotoSans-Regular.ttf'),
		await readFile('src/lib/server/brand/casa-de-guara.png'),
	];
	return { read: () => new Response(assets[readCount++ % assets.length]) };
});

import { createCardSlots, PHOTO_FRAME } from '#lib/image/geometry/card.js';
import { loadPdfAssets } from '#lib/server/pdf/amigo-fraterno/assets.js';
import { drawBlankCard, drawCard } from '#lib/server/pdf/amigo-fraterno/card.js';

type Area = { x: number; y: number; width: number; height: number };

const CAP_HEIGHT_RATIO = 0.714;
const BODY_X_OFFSET = 344;
const MINIMUM_CLEARANCE = 8;

const [slot] = createCardSlots();
const photoFrame: Area = {
	x: slot.x + 246,
	y: slot.y + 12,
	width: PHOTO_FRAME.widthPoints,
	height: PHOTO_FRAME.heightPoints,
};

const overlaps = (first: Area, second: Area) =>
	first.x < second.x + second.width &&
	second.x < first.x + first.width &&
	first.y < second.y + second.height &&
	second.y < first.y + first.height;

const createSpiedPage = async () => {
	const document = await PDFDocument.create();
	const assets = await loadPdfAssets(document);
	const page = document.addPage();
	const spies = {
		drawText: vi.spyOn(page, 'drawText'),
		drawLine: vi.spyOn(page, 'drawLine'),
		drawImage: vi.spyOn(page, 'drawImage'),
		drawRectangle: vi.spyOn(page, 'drawRectangle'),
	};
	return { page, assets, spies };
};

const drawBlankCardOnSpiedPage = async () => {
	const { page, assets, spies } = await createSpiedPage();
	await drawBlankCard(page, slot, assets, '22/11/2026');
	return spies;
};

const drawNamedCardTexts = async (name: string) => {
	const { page, assets, spies } = await createSpiedPage();
	await drawCard(page, { id: 1, name, photo: null, number: '20' }, slot, assets, '10/06/2027');
	return spies.drawText.mock.calls.map(([text, options]) => ({
		text,
		x: options?.x ?? 0,
		baseline: options?.y ?? 0,
		top: (options?.y ?? 0) + (options?.size ?? 0) * CAP_HEIGHT_RATIO,
	}));
};

const measureBodyGaps = (texts: Awaited<ReturnType<typeof drawNamedCardTexts>>, nameLines: string[]) => {
	const body = texts.filter(({ x }) => x >= slot.x + BODY_X_OFFSET);
	const find = (start: string) => body.find(({ text }) => text.startsWith(start))!;
	const [firstLine, lastLine] = [find(nameLines[0]), find(nameLines.at(-1)!)];
	const drawDate = find('Próximo sorteio');
	return [
		find('Amigo Fraterno').baseline - drawDate.top,
		drawDate.baseline - firstLine.top,
		lastLine.baseline - find('"Existem').top,
	];
};

afterEach(() => {
	vi.restoreAllMocks();
});

describe('blank amigo fraterno card', () => {
	it('prints the next draw date without a card number', async () => {
		const { drawText } = await drawBlankCardOnSpiedPage();

		const texts = drawText.mock.calls.map(([text]) => text);

		expect(texts).toContain('Próximo sorteio: 22/11/2026');
		expect(texts.some((text) => /^\d+$/.test(text))).toBe(false);
	});

	it('draws fill lines where the number and the stub and body names go', async () => {
		const { drawLine } = await drawBlankCardOnSpiedPage();

		const starts = drawLine.mock.calls.map(([options]) => options.start);

		expect(starts).toEqual(
			expect.arrayContaining([
				{ x: slot.x + 14, y: slot.y + slot.height - 25 },
				{ x: slot.x + 14, y: slot.y + slot.height - 60 },
				{ x: slot.x + BODY_X_OFFSET, y: expect.closeTo(slot.y + slot.height - 78.3, 1) },
			]),
		);
	});

	it('leaves the photo frame empty', async () => {
		const { drawImage, drawRectangle } = await drawBlankCardOnSpiedPage();

		const outlines = drawRectangle.mock.calls.map(([options]) => options);
		const images = drawImage.mock.calls.map(([, options]) => options as Area);

		expect(outlines).toContainEqual(expect.objectContaining(photoFrame));
		expect(images.filter((image) => overlaps(image, photoFrame))).toEqual([]);
	});
});

describe('amigo fraterno card with a participant name', () => {
	it.each([
		{ name: 'ANA SOUZA', nameLines: ['ANA SOUZA'] },
		{ name: 'ARLETE VICTÓRIA DE MELLO BRANDÃO', nameLines: ['ARLETE VICTÓRIA DE MELLO', 'BRANDÃO'] },
	])('spaces the body texts evenly around $name', async ({ name, nameLines }) => {
		const texts = await drawNamedCardTexts(name);

		const [titleGap, drawDateGap, nameGap] = measureBodyGaps(texts, nameLines);

		expect(titleGap).toBeGreaterThan(MINIMUM_CLEARANCE);
		expect(drawDateGap).toBeCloseTo(titleGap);
		expect(nameGap).toBeCloseTo(titleGap);
	});

	it('keeps a two-line stub name clear of the representative label', async () => {
		const texts = await drawNamedCardTexts('ARLETE VICTÓRIA DE MELLO BRANDÃO');

		const lastNameLine = texts.find(({ text, x }) => text === 'BRANDÃO' && x === slot.x + 14)!;
		const label = texts.find(({ text }) => text === 'Representado(a) por:')!;

		expect(lastNameLine.baseline - label.top).toBeGreaterThan(MINIMUM_CLEARANCE);
	});
});
