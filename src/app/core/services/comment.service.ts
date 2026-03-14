import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CommentService {
  private readonly _httpClient = inject(HttpClient);

  getPostComments(postId: string): Observable<any> {
    return this._httpClient.get(
      environment.baseUrl + `/posts/${postId}/comments?page=1&limit=10`,
    );
  }

  createComment(postId: string, comment: FormData): Observable<any> {
    return this._httpClient.post(
      environment.baseUrl + `/posts/${postId}/comments`,
      comment,
    );
  }

  // Get Comment Replies
  getCommentReplies(postId: string, commentId:string): Observable<any> {
    return this._httpClient.get(
      environment.baseUrl + `/posts/${postId}/comments/${commentId}/replies?page=1&limit=10`,
    );
  }

  // Create Reply (content, image)
  createCommentReply(postId: string, commentId:string, reply: FormData): Observable<any> {
    return this._httpClient.post(
      environment.baseUrl + `/posts/${postId}/comments/${commentId}/replies`,
      reply,
    );
  }

  // Update Comment
  updateComment(postId: string, commentId: string, comment: FormData): Observable<any> {
    return this._httpClient.put(
      environment.baseUrl + `/posts/${postId}/comments/${commentId}`,
      comment,
    );
  }

  // Delete Comment
  deleteComment(postId: string, commentId: string): Observable<any> {
    return this._httpClient.delete(
      environment.baseUrl + `/posts/${postId}/comments/${commentId}`,
    );
  }

  //Like/Unlike Comment
  toggleCommentLike(postId: string, commentId:string): Observable<any>{
    return this._httpClient.put(
      environment.baseUrl + `/posts/${postId}/comments/${commentId}/like`,
      {}
    );
  }

}
