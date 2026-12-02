import { DEPARTMENT_PAGE_SLUGS, type DepartmentPageSlug } from './department-pages/slugs.js';
import { STUDY_MATERIAL_SLUGS, type StudyMaterialSlug } from './study-materials/slugs.js';

export type SiteSectionPath = 'departamentos' | 'material-de-estudo';

export type SitePath =
	| SiteSectionPath
	| 'a-instituicao'
	| 'diretoria'
	| 'palestras'
	| `departamentos/${DepartmentPageSlug}`
	| `material-de-estudo/${StudyMaterialSlug}`;

export type SiteMenuLink = { kind: 'link'; rotulo: string; path: SitePath };

export type SiteMenuGroup = { kind: 'group'; path: SiteSectionPath; rotulo: string; links: readonly SiteMenuLink[] };

export type SiteMenuItem = SiteMenuLink | SiteMenuGroup;

const DEPARTMENT_LABELS: Record<DepartmentPageSlug, string> = {
	biblioteca: 'Biblioteca',
	evangelizacao: 'Evangelização',
	juventude: 'Juventude',
	manjedoura: 'Manjedoura',
	recanto: 'Recanto de Potira',
};

const STUDY_MATERIAL_LABELS: Record<StudyMaterialSlug, string> = {
	'atendimento-fraterno': 'Atendimento Fraterno',
	codificacao: 'Codificação',
	'curso-de-passes': 'Curso de Passes',
	'evangelho-no-lar': 'Evangelho no Lar',
};

const link = (rotulo: string, path: SitePath): SiteMenuLink => ({ kind: 'link', rotulo, path });

const DEPARTMENT_LINKS = DEPARTMENT_PAGE_SLUGS.map((slug) => link(DEPARTMENT_LABELS[slug], `departamentos/${slug}`));

const STUDY_MATERIAL_LINKS = STUDY_MATERIAL_SLUGS.map((slug) =>
	link(STUDY_MATERIAL_LABELS[slug], `material-de-estudo/${slug}`),
);

export const DEPARTMENT_MENU_GROUP: SiteMenuGroup = {
	kind: 'group',
	path: 'departamentos',
	rotulo: 'Departamentos',
	links: DEPARTMENT_LINKS,
};

export const STUDY_MATERIAL_MENU_GROUP: SiteMenuGroup = {
	kind: 'group',
	path: 'material-de-estudo',
	rotulo: 'Material de Estudo',
	links: STUDY_MATERIAL_LINKS,
};

export const SITE_MENU: readonly SiteMenuItem[] = [
	link('A instituição', 'a-instituicao'),
	link('Diretoria', 'diretoria'),
	DEPARTMENT_MENU_GROUP,
	link('Palestras', 'palestras'),
	STUDY_MATERIAL_MENU_GROUP,
];

const TRAILING_SLASH = /\/$/;

export const isCurrentPage = (menuItem: SiteMenuItem, currentPath: string) =>
	currentPath.replace(TRAILING_SLASH, '') === `/${menuItem.path}`;

export const holdsCurrentPage = (group: SiteMenuGroup, currentPath: string) =>
	isCurrentPage(group, currentPath) || group.links.some((menuLink) => isCurrentPage(menuLink, currentPath));
