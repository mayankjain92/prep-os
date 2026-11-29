export interface RoadmapNodeItem {
  id: string;
  title: string;
  description?: string;
  subNodes?: RoadmapNodeItem[];
}

export interface RoadmapSection {
  mainTitle: string;
  mainId: string;
  description?: string;
  leftNodes?: RoadmapNodeItem[];
  rightNodes?: RoadmapNodeItem[];
}
