import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LoginService } from './login.service';

describe('LoginService', () => {
  let service: LoginService;
  const BEARER_TOKEN_KEY = 'auth_token'; 

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LoginService]
    });
    service = TestBed.inject(LoginService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should login successfully and store token', async () => {
    const email = 'test@example.com';
    const password = 'password123';

    const result = await service.login(email, password);

    expect(result.success).toBe(true);
    expect(result.token).toBeTruthy();
    expect(localStorage.getItem(BEARER_TOKEN_KEY)).toBe(result.token);
  });

  it('should check if user is logged in', async () => {
    expect(service.isLoggedIn()).toBe(false);

    await service.login('test@example.com', 'password123');

    expect(service.isLoggedIn()).toBe(true);
  });

  it('should get the current token', async () => {
    expect(service.getToken()).toBeNull();

    const result = await service.login('test@example.com', 'password123');

    expect(service.getToken()).toBe(result.token);
  });

  it('should logout and remove token', async () => {
    await service.login('test@example.com', 'password123');
    expect(service.isLoggedIn()).toBe(true);

    service.logout();

    expect(service.isLoggedIn()).toBe(false);
    expect(service.getToken()).toBeNull();
    expect(localStorage.getItem(BEARER_TOKEN_KEY)).toBeNull();
  });
});
