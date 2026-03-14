import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PostsService {
  private readonly _httpClient = inject(HttpClient);

  // get all posts
  getPosts(): Observable<any> {
    return this._httpClient.get(environment.baseUrl + `/posts`);
  }

  // get home feed
  getHomeFeed(pageSize: number = 20): Observable<any> {
    return this._httpClient.get(
      environment.baseUrl + `/posts/feed?only=following&limit=${pageSize}`,
    );
  }

  // create new post
  createPost(post: any): Observable<any> {
    return this._httpClient.post(environment.baseUrl + `/posts`, post);
  }

  // edit post
  updatePost(postId: string, post: any): Observable<any> {
    return this._httpClient.put(environment.baseUrl + `/posts/${postId}`, post);
  }

  // get single post
  getPost(postId: string): Observable<any> {
    return this._httpClient.get(environment.baseUrl + `/posts/${postId}`);
  }

  // get post likes
  getPostLikes(
    postId: string,
    pageNumber: number = 1,
    pageSize: number = 20,
  ): Observable<any> {
    return this._httpClient.get(
      environment.baseUrl +
        `/posts/${postId}/likes?page=${pageNumber}&limit=${pageSize}`,
    );
  }

  // get post likes
  getPostShares(
    postId: string,
    pageNumber: number = 1,
    pageSize: number = 20,
  ): Observable<any> {
    return this._httpClient.get(
      environment.baseUrl +
        `/posts/${postId}/shares?page=${pageNumber}&limit=${pageSize}`,
    );
  }

  // get post likes
  getPostCommentsUsers(
    postId: string,
    pageNumber: number = 1,
    pageSize: number = 20,
  ): Observable<any> {
    return this._httpClient.get(
      environment.baseUrl +
        `/posts/${postId}/comments?page=${pageNumber}&limit=${pageSize}`,
    );
  }

  // delete post
  deletePost(postId: string): Observable<any> {
    return this._httpClient.delete(environment.baseUrl + `/posts/${postId}`);
  }

  // like & unLike post
  togglePostLike(postId: string): Observable<any> {
    return this._httpClient.put(
      environment.baseUrl + `/posts/${postId}/like`,
      {},
    );
  }

  //Bookmark/Unbookmark Post
  togglePostBookmark(postId: string): Observable<any> {
    return this._httpClient.put(
      environment.baseUrl + `/posts/${postId}/bookmark`,
      {},
    );
  }

  //Share Post
  sharePost(postId: string): Observable<any> {
    return this._httpClient.post(
      environment.baseUrl + `/posts/${postId}/share`,
      {},
    );
  }

}
