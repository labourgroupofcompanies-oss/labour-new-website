import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqAccordion({ items = [] }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleAccordion(index);
    }
  };

  return (
    <div className="accordion">
      {items.map((item, index) => {
        const isOpen = activeIndex === index;
        const headerId = `faq-header-${index}`;
        const panelId = `faq-panel-${index}`;

        return (
          <div key={index} className="accordion-item">
            <button
              id={headerId}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="accordion-header"
              onClick={() => toggleAccordion(index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              type="button"
            >
              <span>{item.question}</span>
              <ChevronDown 
                size={18} 
                className={`accordion-icon ${isOpen ? 'open' : ''}`} 
              />
            </button>
            <div
              id={panelId}
              aria-labelledby={headerId}
              role="region"
              className={`accordion-panel ${isOpen ? 'open' : ''}`}
              style={{
                // Smooth CSS transition max-height bound
                maxHeight: isOpen ? '300px' : '0px'
              }}
            >
              <p style={{ margin: 0, padding: '0.5rem 0' }}>
                {item.answer}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
