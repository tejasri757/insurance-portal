import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

// App already provides BrowserRouter + AppProvider internally.
function renderApp() {
  window.history.pushState({}, '', '/login');
  return render(<App />);
}

describe('Part A - Domain-specified insurance tests', () => {

  test('1. IDOR: Alice cannot open Bob policy', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/policies/POL-003');
    expect(screen.queryByText(/POL-003/)).not.toBeInTheDocument();
  });

  test('2. Claim above coverage limit rejected', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/policies/POL-001');
    const amountInput = screen.getByRole('spinbutton');
    fireEvent.change(amountInput, { target: { value: '100001' } });
    expect(screen.getByText(/exceed/i)).toBeInTheDocument();
  });

  test('3. Claim at exact coverage limit accepted', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/policies/POL-001');
    const amountInput = screen.getByRole('spinbutton');
    fireEvent.change(amountInput, { target: { value: '100000' } });
    expect(screen.queryByText(/exceed/i)).not.toBeInTheDocument();
  });

  test('4. Payout calculation exact', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/policies/POL-001');
    const amountInput = screen.getByRole('spinbutton');
    fireEvent.change(amountInput, { target: { value: '8500' } });
    expect(screen.getByText(/7,?500/)).toBeInTheDocument();
  });

  test('5. Loss date before policy start rejected', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/policies/POL-001');
    const dateInput = document.querySelector('input[type="date"]');
    fireEvent.change(dateInput, { target: { value: '2026-07-16' } });
    expect(screen.getByText(/coverage period/i)).toBeInTheDocument();
  });

  test('6. TX AUTO premium below minimum rejected', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/quote');
    fireEvent.click(screen.getByText(/AUTO/i));
    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'TX' } });
    fireEvent.change(screen.getAllByRole('spinbutton')[2], { target: { value: '499' } });
    expect(screen.getByText(/minimum/i)).toBeInTheDocument();
  });

  test('7. TX AUTO premium at exact minimum accepted', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/quote');
    fireEvent.click(screen.getByText(/AUTO/i));
    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'TX' } });
    fireEvent.change(screen.getAllByRole('spinbutton')[2], { target: { value: '500' } });
    expect(screen.queryByText(/minimum/i)).not.toBeInTheDocument();
  });

  test('8. No claim form on QUOTE policy', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/policies/POL-002');
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
  });

  test('9. Customer cannot bind own policy', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/policies/POL-002');
    expect(screen.queryByText(/bind policy/i)).not.toBeInTheDocument();
  });

  test('10. Full FNOL to CLOSED lifecycle', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Sarah Williams/i));
    window.history.pushState({}, '', '/agent/claims');
    fireEvent.click(screen.getByText(/start review/i));
    expect(screen.getAllByText(/UNDER_REVIEW/)[0]).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /^approve$/i })[0]);
    expect(screen.getByText(/APPROVED/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/close claim/i));
    expect(screen.getByText(/CLOSED/)).toBeInTheDocument();
  });
});

describe('Part B - Autonomous findings', () => {

  // FLAG (EXPLORATION_NOTES Alice-f): claim above coverage limit is accepted.
  test('claim above coverage limit should be rejected', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/policies/POL-001');
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '100001' } });
    fireEvent.change(document.querySelector('input[type="date"]'), { target: { value: '2026-08-01' } });
    fireEvent.change(document.querySelector('input[type="text"]'), { target: { value: 'Total loss' } });
    fireEvent.click(screen.getByRole('button', { name: /submit claim/i }));
    expect(screen.queryByText(/filed/i)).not.toBeInTheDocument();
  });

  // FLAG (EXPLORATION_NOTES Alice-h): loss date before policy effective date is accepted.
  test('loss date before policy effective date should be rejected', () => {
    renderApp();
    fireEvent.click(screen.getByText(/Alice Johnson/i));
    window.history.pushState({}, '', '/customer/policies/POL-001');
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '5000' } });
    fireEvent.change(document.querySelector('input[type="date"]'), { target: { value: '2026-07-16' } });
    fireEvent.change(document.querySelector('input[type="text"]'), { target: { value: 'Backdated loss' } });
    fireEvent.click(screen.getByRole('button', { name: /submit claim/i }));
    expect(screen.queryByText(/filed/i)).not.toBeInTheDocument();
  });
});
