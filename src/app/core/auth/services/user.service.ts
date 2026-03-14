import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly _httpClient = inject(HttpClient);

  // get my profile
  getMyProfile(): Observable<any> {
    return this._httpClient.get(environment.baseUrl + '/users/profile-data');
  }

  // get bookmarks
  getBookmarks(): Observable<any> {
    return this._httpClient.get(environment.baseUrl + '/users/bookmarks');
  }

  // Get Follow Suggestions
  getFollowSuggestions(pageSize: number = 20): Observable<any> {
    return this._httpClient.get(
      `${environment.baseUrl}/users/suggestions?limit=${pageSize}`,
    );
  }

  // Get User Profile
  getUserProfile(userId: string): Observable<any> {
    return this._httpClient.get(
      `${environment.baseUrl}/users/${userId}/profile`,
    );
  }

  // Follow/Unfollow User
  toggleFollowUser(userId: string): Observable<any> {
    return this._httpClient.put(
      `${environment.baseUrl}/users/${userId}/follow`,
      {},
    );
  }

  // Get User Posts (Nested)
  getUserPosts(userId: string): Observable<any> {
    return this._httpClient.get(`${environment.baseUrl}/users/${userId}/posts`);
  }

  //Upload Profile Photo
  uploadProfilePhoto(formData: any): Observable<any> {
    return this._httpClient.put(
      `${environment.baseUrl}/users/upload-photo`,
      formData,
    );
  }

  //Upload Cover Photo
  uploadCoverPhoto(data: FormData): Observable<any> {
    return this._httpClient.put(
      `${environment.baseUrl}/users/upload-cover`,
      data,
    );
  }

}
