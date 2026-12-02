import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { UNSAFE_PortalProvider } from 'react-aria';
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  DateInput,
  DatePicker,
  DateSegment,
  Dialog,
  Group,
  Heading,
  Label,
  Popover,
} from 'react-aria-components';
import './styles.css';

// The setup that triggers the bug: overlays portal into a positioned,
// zero-size container at the document origin instead of into <body>.
const portal = document.createElement('div');
portal.id = 'portal';
portal.style.cssText = 'position: absolute; top: 0; left: 0; width: 0; height: 0;';
document.body.appendChild(portal);

const PADDING = 12; // Popover's default containerPadding.

/** Shows the popover's inline max-height next to the value it should have. */
function Readout() {
  const [text, setText] = useState('Open the date picker.');
  useEffect(() => {
    const id = setInterval(() => {
      const popover = portal.querySelector('.react-aria-Popover');
      if (popover === null) {
        setText(`scrollY = ${Math.round(window.scrollY)}px. Open the date picker.`);
        return;
      }
      const top = popover.getBoundingClientRect().top;
      const expected = Math.round(window.innerHeight - PADDING - top);
      const actual = popover.style.maxHeight;
      const ok = Math.abs(parseFloat(actual) - expected) <= 1;
      setText(
        `scrollY = ${Math.round(window.scrollY)}px · max-height = ${actual} · expected ≈ ${expected}px · ${ok ? 'OK' : 'BUG'}`,
      );
    }, 200);
    return () => clearInterval(id);
  }, []);
  return <output className="readout">{text}</output>;
}

function App() {
  return (
    <UNSAFE_PortalProvider getContainer={() => portal}>
      <Readout />
      <main>
        <h1>Popover max-height shrinks with page scroll</h1>
        <p>
          Overlays portal into <code>#portal</code>, an absolutely positioned 0×0 div at the
          document origin. Open the picker at the top of the page: it fits. Then scroll down
          until the picker below is near the top of the window and open it: the popover's
          max-height drops by the scroll offset, and the calendar spills out of it.
        </p>
        <Picker label="At the top (no scroll needed)" />
        <div className="spacer">Scroll down ↓</div>
        <Picker label="Far down the page (scroll until near the top of the window)" />
        <div className="spacer" />
      </main>
    </UNSAFE_PortalProvider>
  );
}

function Picker({ label }) {
  return (
    <DatePicker>
      <Label>{label}</Label>
      <Group>
        <DateInput>{(segment) => <DateSegment segment={segment} />}</DateInput>
        <Button>▼</Button>
      </Group>
      <Popover>
        <Dialog aria-label="Calendar">
          <Calendar>
            <header>
              <Button slot="previous">◀</Button>
              <Heading />
              <Button slot="next">▶</Button>
            </header>
            <CalendarGrid>{(date) => <CalendarCell date={date} />}</CalendarGrid>
          </Calendar>
        </Dialog>
      </Popover>
    </DatePicker>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
