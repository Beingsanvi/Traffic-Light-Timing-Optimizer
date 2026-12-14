// The original component's property inspector is only used in the Framer editor.
export const addPropertyControls = () => {};
export const useIsStaticRenderer = () => false;
export const RenderTarget = Object.freeze({ canvas: 'canvas', current: () => 'preview' });
export const ControlType = Object.freeze(Object.fromEntries([
    'Array', 'Object', 'String', 'ResponsiveImage', 'Number', 'Color', 'Link', 'Boolean',
    'Enum', 'Font', 'Padding', 'BorderRadius', 'Gap', 'Border', 'Transition', 'EventHandler'
].map(type => [type, type])));
