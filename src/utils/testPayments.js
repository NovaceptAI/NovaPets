// Test payments take no money, so customers never see them.
// Open any page with ?testpay=1 to try them in this browser tab.
// main.jsx loads this first, because moving to another page drops the ?testpay=1.
const TEST_KEY = 'novapets-testpay';

const readFlag = () => {
  try {
    if (new URLSearchParams(window.location.search).get('testpay') === '1') {
      sessionStorage.setItem(TEST_KEY, '1');
    }
    return sessionStorage.getItem(TEST_KEY) === '1';
  } catch {
    return false;
  }
};

export const isTestingPayments = readFlag();
