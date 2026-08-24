export type CaseStatus = 'active' | 'coming-soon';

export type CaseFile = {
  id: string;
  caseNumber: string;
  title: string;
  topic: string;
  status: CaseStatus;
  coverAsset: string;
  perspectiveAsset: string;
  openAsset?: string;
  previewAsset?: string;
  contentType?: 'pdf-pages';
  contentPath?: string;
  pageCount?: number;
};

const asset = (path: string) => `./assets/${path}`;

export const cases: CaseFile[] = [
  {
    id: 'ikea', caseNumber: '01', title: 'IKEA', topic: 'Kommunikationspolitik', status: 'active',
    coverAsset: asset('cases/ikea/folder-front.png'),
    perspectiveAsset: asset('cases/ikea/folder-perspective.png'),
    openAsset: asset('cases/ikea/folder-open-composed.png'),
    previewAsset: asset('cases/ikea/catalog-preview.png'),
    contentType: 'pdf-pages', contentPath: asset('cases/ikea/catalog/pages'), pageCount: 15,
  },
  {
    id: 'case-02', caseNumber: '02', title: 'Neue Akte', topic: 'Wird freigegeben', status: 'coming-soon',
    coverAsset: asset('cases/future/folder-blank.png'), perspectiveAsset: asset('cases/future/folder-blank.png'),
  },
  {
    id: 'case-03', caseNumber: '03', title: 'Neue Akte', topic: 'Wird freigegeben', status: 'coming-soon',
    coverAsset: asset('cases/future/folder-blank.png'), perspectiveAsset: asset('cases/future/folder-blank.png'),
  },
];
