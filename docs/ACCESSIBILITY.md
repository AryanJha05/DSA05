# Accessibility review

Target WCAG 2.2 AA and record the specific steps tested. The public shell and workspace have different navigation. Check both.

1. At /, tab to Skip to content, activate it and confirm focus enters main. Open search, navigate results by keyboard, close with Escape and verify focus returns to the trigger. Repeat in the mobile drawer. Check visible focus against both themes.
2. In /lab/bubble, use the timeline with Home, End and arrow keys. Activate Play, Pause, Previous and Next with the keyboard. Verify the live step description and current pseudocode line agree. Check that shortcuts do not consume keys in text inputs or a dialog.
3. In /lab/dijkstra, move a vertex with the arrow keys and check focus visibility. In /lab/reverse check the text representation of links. Verify that labels, boundaries and indices convey meaning without color.
4. Switch on reduced motion, replay and scrub. Correct state must appear immediately. In classroom view zoom, pan and exit with Escape. Check the order and names of controls using a screen reader when available.
5. Inspect at 320, 375, 390, 414, 768, 1024, 1280, 1440 and 1920 CSS pixels and at 200% zoom. Keep broad tables and code horizontally scrollable inside their own regions. Check touch targets, text clipping, contrast, reflow and validation messages.

Automated coverage lives in tests/access.spec.ts, responsive.spec.ts and studio.spec.ts. Use [the test guide](TESTING.md). Report browser, zoom, theme, input method, assistive technology and the smallest failing path through the accessibility form. A passing automated audit cannot certify full conformance.
