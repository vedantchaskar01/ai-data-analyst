import { Activity, BarChart3, LayoutDashboard, Sparkles } from 'lucide-react';
import { SUGGESTED_QUERIES } from '../constants/suggestions';

const ICON_MAP = {
  activity: Activity,
  bar: BarChart3,
  dashboard: LayoutDashboard,
  sparkles: Sparkles,
};

export default function SuggestionGrid({ onSelect }) {
  return (
    <div className="suggestion-grid">
      {SUGGESTED_QUERIES.map((item) => {
        const Icon = ICON_MAP[item.icon] || Sparkles;
        return (
          <div key={item.label} className="suggestion-card" onClick={() => onSelect(item.query)}>
            <Icon className="sugg-icon" size={24} />
            <div className="sugg-text">{item.label}</div>
          </div>
        );
      })}
    </div>
  );
}
