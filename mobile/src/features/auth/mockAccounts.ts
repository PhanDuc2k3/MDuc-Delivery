const mockAccounts = [
  { email: 'test@gmail.com', password: '123123', name: 'Nhân viên thử nghiệm' },
];

export function authenticateMockAccount(account: string, password: string) {
  const email = account.trim().toLowerCase();
  const match = mockAccounts.find((entry) => entry.email === email && entry.password === password);
  return match ? { email: match.email, name: match.name } : undefined;
}
