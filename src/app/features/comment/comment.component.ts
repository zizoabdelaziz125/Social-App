import { Component, inject, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommentService } from '../../core/services/comment.service';
import { Comment } from '../../core/models/comment.interface';

@Component({
  selector: 'app-comment',
  imports: [ReactiveFormsModule],
  templateUrl: './comment.component.html',
  styleUrl: './comment.component.css',
})
export class CommentComponent {
  private readonly _commentService = inject(CommentService);

  loggedUser: any = JSON.parse(localStorage.getItem('user') || '{}');
  comments: Comment[] = [];
  @Input() postId!: string;

  loading: boolean = true;
  isSendingComment: boolean = false;
  error = false;
  newComment = new FormControl('');
  mediaFile!: File | null;
  mediaPreview: string | null = null;
  isImage = true;
  errorMessage: string = '';

  // reply data
  showReplyForm: boolean = false;
  replyMediaFile!: File | null;
  replyMediaPreview: string | null = null;
  isSendingReply: Boolean = false;
  newReply = new FormControl('');
  replies: { [key: string]: any[] } = {};

  editingCommentId: string | null = null;
  editControl = new FormControl('');

  editImageFile!: File | null;
  editImagePreview: string | null = null;
  removeImage = false;

  ngOnInit() {
    this.getPostComments();
  }

  onMediaSelect(event: any) {
    const file = event.target.files[0];

    if (!file) return;

    this.mediaFile = file;

    const reader = new FileReader();

    reader.onload = () => {
      this.mediaPreview = reader.result as string;
    };

    reader.readAsDataURL(file);

    this.isImage = file.type.startsWith('image');
  }

  //on Reply Media Select
  onReplyMediaSelect(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    this.replyMediaFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.replyMediaPreview = reader.result as string;
    };
    reader.readAsDataURL(file);
    this.isImage = file.type.startsWith('image');
  }

  removeMedia() {
    this.mediaFile = null;
    this.mediaPreview = null;
  }

  //removeReplyMedia
  removeReplyMedia() {
    this.replyMediaFile = null;
    this.replyMediaPreview = null;
  }

  addComment() {
    if (!this.newComment.value && !this.mediaFile) return;

    this.isSendingComment = true;
    const formData = new FormData();
    formData.append('content', this.newComment.value ?? '');
    if (this.mediaFile) {
      formData.append('image', this.mediaFile);
    }

    this._commentService.createComment(this.postId, formData).subscribe({
      next: (res) => {
        this.getPostComments();
        this.newComment.setValue('');
        this.removeMedia();
        this.errorMessage = '';
        this.isSendingComment = false;
      },
      error: (err) => {
        this.isSendingComment = false;
      },
      complete: () => {
        this.isSendingComment = false;
      },
    });
  }

  addReply(commentId: string) {
    if (!this.newReply.value && !this.replyMediaFile) return;

    this.isSendingReply = true;
    const formData = new FormData();
    formData.append('content', this.newReply.value ?? '');
    if (this.replyMediaFile) {
      formData.append('image', this.replyMediaFile);
    }

    this._commentService
      .createCommentReply(this.postId, commentId, formData)
      .subscribe({
        next: (res) => {
          console.log(res);
          this.newReply.setValue('');
          this.removeReplyMedia();
          this.errorMessage = '';
          this.isSendingReply = false;
        },
        error: (err) => {
          this.isSendingReply = false;
        },
        complete: () => {
          this.isSendingReply = false;
        },
      });
  }

  getPostComments(): void {
    this.loading = true;
    this.error = false;

    this._commentService.getPostComments(this.postId).subscribe({
      next: (response) => {
        this.comments = response.data.comments;
        this.comments = response.data.comments.map((comment: Comment) => ({
          ...comment,
          likesCount: comment.likes?.length || 0,
          repliesCount: comment.repliesCount || 0,
          liked: comment.likes?.includes(this.loggedUser._id),
        }));
        this.loading = false;
        console.log(response);
      },
      error: () => {
        this.error = true;
        this.loading = false;
      },
    });
  }

  toggleCommentLike(comment: any) {
    this._commentService.toggleCommentLike(this.postId, comment._id).subscribe({
      next: (res) => {
        comment.liked = res.data.liked;
        comment.likesCount = res.data.likesCount;
        console.log(res);
      },
    });
  }

  deleteComment(commentId: string) {
    this._commentService.deleteComment(this.postId, commentId).subscribe({
      next: () => {
        this.comments = this.comments.filter((c) => c._id !== commentId);
      },
    });
  }

  startEdit(comment: any) {
    if (this.editingCommentId === comment._id) {
      this.editingCommentId = null;
      return;
    }
    this.editingCommentId = comment._id;
    this.editControl.setValue(comment.content);
  }

  cancelEdit() {
    this.editingCommentId = null;
    this.editControl.setValue('');
    this.editImageFile = null;
    this.editImagePreview = null;
    this.removeImage = false;
  }

  saveEdit(comment: any) {
    if (!this.editControl.value?.trim()) return;

    const formData = new FormData();
    formData.append('content', this.editControl.value || '');
    if (this.editImageFile) {
      formData.append('image', this.editImageFile);
    }
    if (this.removeImage) {
      formData.append('removeImage', 'true');
    }

    this._commentService
      .updateComment(this.postId, comment._id, formData)
      .subscribe({
        next: () => {
          comment.content = this.editControl.value;
          if (this.editImagePreview) {
            comment.image = this.editImagePreview;
          }
          this.cancelEdit();
        },
      });
  }

  reply(commentId: string) {
    this.showReplyForm = !this.showReplyForm;
    this._commentService.getCommentReplies(this.postId, commentId).subscribe({
      next: (res) => {
        this.replies[commentId] = res.data.replies;
        const comment = this.comments.filter((c) => c._id == commentId);
        if (comment) comment[0].repliesCount = this.replies[commentId].length;
        console.log(res);
      },
    });
  }

  onEditImageSelect(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    this.editImageFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.editImagePreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeEditImage(comment: any) {
    this.editImageFile = null;
    this.editImagePreview = null;
    this.removeImage = true;
    comment.image = null;
  }
}
