import React, { memo } from 'react';
import { Check } from 'lucide-react';

const WordCard = memo(({ term, definition, examples, completed, onUpdate, onToggle }) => {
    return (
        <div className={`word-card ${completed ? 'completed' : ''}`}>
            <div className="word-header">
                <h3 className="word-title">{term}</h3>
                <div
                    className="status-check"
                    role="button"
                    title="Mark as learned"
                    onClick={() => onToggle(term)}
                >
                    {completed && <Check size={14} strokeWidth={3} />}
                </div>
            </div>

            <div className="input-group">
                <label className="input-label">Definition</label>
                <textarea
                    className="styled-textarea"
                    placeholder="Write the definition..."
                    value={definition}
                    onChange={(e) => onUpdate(term, 'definition', e.target.value)}
                />
            </div>

            <div className="input-group">
                <label className="input-label">Examples</label>
                <textarea
                    className="styled-textarea sm"
                    placeholder="Add examples, use cases..."
                    value={examples}
                    onChange={(e) => onUpdate(term, 'examples', e.target.value)}
                />
            </div>
        </div>
    );
});

export default WordCard;
