import type { LocalizedText } from './app';
import type { DiagramState } from './diagram';

export type WikiCategory =
  | 'panels'
  | 'inverters'
  | 'batteries'
  | 'wiring'
  | 'basics'
  | 'subsidies'
  | 'scams';

export interface WikiNode {
  id: string;
  category: WikiCategory;
  thumbWebp: string;
  backdropWebp: string;
  pillBadge: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  searchTags: string[];
  depth1_eli5: {
    analogy: LocalizedText;
    visualRuleOfThumb: LocalizedText;
  };
  depth2_practical: {
    comparisonTable?: {
      headers: LocalizedText[];
      rows: LocalizedText[][];
    };
    buyingAdvice: LocalizedText[];
  };
  depth3_deepDive: {
    technicalExplanation: LocalizedText;
    vendorTraps: LocalizedText[];
    relatedDiagramPreset?: Partial<DiagramState>;
  };
}
