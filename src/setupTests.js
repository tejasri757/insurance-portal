import '@testing-library/jest-dom';
import { act } from 'react';

// jsdom's pushState does not emit popstate, so react-router never sees
// programmatic URL changes made from tests. Bridge the two.
const originalPushState = window.history.pushState.bind(window.history);
window.history.pushState = (...args) => {
  originalPushState(...args);
  act(() => {
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
};
