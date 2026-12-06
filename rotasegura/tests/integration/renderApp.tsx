import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App';
import { AppProvider } from '../../src/state/AppContext';

export function renderApp() {
  const user = userEvent.setup();
  const utils = render(
    <AppProvider>
      <App />
    </AppProvider>,
  );
  return { user, ...utils };
}
