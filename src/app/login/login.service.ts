import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private http: HttpClient;
  protected baseUrl = environment.proxyApiUrl;
  protected xOriginKey = environment.xOrigin.key;
  protected xApiKey = environment.xApi.key;
  private readonly AUTHGWCONSTANTS = {
    bearerToken: 'auth_token',
  };

  constructor(http: HttpClient) {
    this.http = http;
  }
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem(this.AUTHGWCONSTANTS.bearerToken);
    return new HttpHeaders({
      Authorization: 'Bearer ' + token,
      'x-Origin-Key': this.xOriginKey,
      'x-Api-Key': this.xApiKey,
    });
  }

  /**
   * Mock authentication: Generate and store a dummy token
   * In a real application, this would call an API endpoint
   * @param email - User email
   * @param password - User password
   * @returns Promise with success status and token
   */
  login(email: string, password: string): Promise<{ success: boolean; token?: string; message?: string }> {
    return new Promise((resolve) => {
      console.log('Login attempt for:', email);
      const mockToken = 'mock_token_' + Date.now() + '_' + Math.random().toString(36).substring(7);
      localStorage.setItem(this.AUTHGWCONSTANTS.bearerToken, mockToken);
      
      console.log('Mock token stored:', mockToken);
      console.log('Token saved to localStorage. All API calls will use this token.');
      
      resolve({
        success: true,
        token: mockToken,
        message: 'Login successful'
      });
    });
  }

  /**
   * Check if user is logged in (has a token)
   * @returns boolean indicating if user is logged in
   */
  isLoggedIn(): boolean {
    const token = localStorage.getItem(this.AUTHGWCONSTANTS.bearerToken);
    return token !== null && token !== undefined;
  }

  /**
   * Get the current authentication token
   * @returns token string or null
   */
  getToken(): string | null {
    return localStorage.getItem(this.AUTHGWCONSTANTS.bearerToken);
  }
  logout(): void {
    localStorage.removeItem(this.AUTHGWCONSTANTS.bearerToken);
    console.log('User logged out. Token removed from localStorage.');
  }
  getUsers(): Observable<any> {
    return this.http.get<any>(
      this.baseUrl + '/users',
      {
        headers: this.getHeaders(),
      },
    );
  }

  getPosts(urlParams: any): Observable<any> {
    return this.http.get<any>(
      this.baseUrl + '/posts',
      {
        headers: this.getHeaders(),
        params: urlParams,
      },
    );
  }

  getPostById(postId: number): Observable<any> {
    return this.http.get<any>(
      this.baseUrl + '/posts/' + postId,
      {
        headers: this.getHeaders(),
      },
    );
  }

  createPost(data: any): Observable<any> {
    return this.http.post<any>(
      this.baseUrl + '/posts',
      data,
      {
        headers: this.getHeaders(),
      },
    );
  }

  updatePost(postId: number, data: any): Observable<any> {
    return this.http.put<any>(
      this.baseUrl + '/posts/' + postId,
      data,
      {
        headers: this.getHeaders(),
      },
    );
  }

  deletePost(postId: number): Observable<any> {
    return this.http.delete<any>(
      this.baseUrl + '/posts/' + postId,
      {
        headers: this.getHeaders(),
      },
    );
  }
}
