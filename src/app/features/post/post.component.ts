import { Component, inject, Input, OnInit } from '@angular/core';
import { Post } from '../../core/models/post.interface';
import { initFlowbite } from 'flowbite';
import { RouterLink } from '@angular/router';
import { PostsService } from '../../core/services/posts.service';
import { ToastrService } from 'ngx-toastr';
import { CommentComponent } from '../comment/comment.component';

@Component({
  selector: 'app-post',
  imports: [CommentComponent, RouterLink],
  templateUrl: './post.component.html',
  styleUrl: './post.component.css',
})
export class PostComponent implements OnInit {
  private readonly _postService = inject(PostsService);
  private readonly _toastrServise = inject(ToastrService);

  @Input({ required: true }) post!: Post;
  loggedUser: any = JSON.parse(localStorage.getItem('user') || '{}');
  toggleLikeLoading = false;

  showStatsModal = false;
  activeStats: 'likes' | 'comments' | 'shares' = 'likes';
  statsUsers: any[] = [];
  likes: any[] = [];
  comments: any[] = [];

  ngOnInit(): void {
    this.post.liked = this.post.likes.includes(this.loggedUser._id);
    this.post.isMyPost = this.post.user._id == this.loggedUser._id;
  }

  ngAfterViewInit(): void {
    initFlowbite();
  }

  toggleLike() {
    this.toggleLikeLoading = true;
    this._postService.togglePostLike(this.post._id).subscribe({
      next: (res) => {
        this.post.likesCount = res.data.likesCount;
        this.post.liked = res.data.liked;
        this.toggleLikeLoading = false;
      },
      error: (err) => {
        this.toggleLikeLoading = false;
      },
      complete: () => {
        this.toggleLikeLoading = false;
      },
    });
  }

  toggleBookmark() {
    this._postService.togglePostBookmark(this.post._id).subscribe({
      next: (res) => {
        this.post.bookmarked = res.data.bookmarked;
      },
    });
  }

  deletePost(postId: string) {
    this._postService.deletePost(postId).subscribe({
      next: (response) => {
        this._toastrServise.success('Post deleted successfully', 'success');
      },
      error: () => {
        this._toastrServise.error('Failed to delete post', 'error');
      },
    });
  }

  openStats(type: 'likes' | 'comments' | 'shares') {
    this.activeStats = type;
    this.showStatsModal = true;

    if (type === 'likes') {
      this.getLikes();
    }

    if (type === 'comments') {
      this.getCommentsUsers();
    }

    if (type === 'shares') {
      this.getShares();
    }
  }

  getLikes() {
    this._postService.getPostLikes(this.post._id).subscribe({
      next: (res) => {
        this.likes = res.data.likes;
        console.log(res);
      },
    });
  }

  getShares() {
    this._postService.getPostShares(this.post._id).subscribe({
      next: (res) => {
        this.statsUsers = res.data.users;
        console.log(res);
      },
    });
  }

  getCommentsUsers() {
    this._postService.getPostCommentsUsers(this.post._id).subscribe({
      next: (res) => {
        this.comments = res.data.comments;
        console.log(res);
      },
    });
  }

  sharePost(){
    this._postService.sharePost(this.post._id).subscribe({
      next: (res) => {
        this.post.sharesCount = res.data.sharesCount;
      },
    });
  }

}
