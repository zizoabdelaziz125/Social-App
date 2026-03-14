import { Component, inject, OnInit, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PostsService } from '../../core/services/posts.service';
import { Post } from '../../core/models/post.interface';
import { initFlowbite } from 'flowbite';

@Component({
  selector: 'app-post-update',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './post-update.component.html',
  styleUrl: './post-update.component.css',
})
export class PostUpdateComponent implements OnInit, AfterViewInit {

  private readonly _activatedRoute = inject(ActivatedRoute);
  private readonly _postService = inject(PostsService);
  private readonly _router = inject(Router);

  postId: string = '';
  post!: Post;

  body = new FormControl('');
  privacy = new FormControl('public');

  imageFile: File | null = null;
  imagePreview: string | null = null;

  isExpanded = false;
  isUpdating = false;

  privacyOptions = [
    { value: 'public', label: 'Public', icon: 'fa-solid fa-earth-americas text-blue-500' },
    { value: 'following', label: 'Following', icon: 'fa-solid fa-user-group text-green-500' },
    { value: 'only_me', label: 'Only Me', icon: 'fa-solid fa-lock text-gray-500' },
  ];

  privacyIndex = 0;
  currentPrivacy = this.privacyOptions[0];

  ngOnInit(): void {
    this._activatedRoute.paramMap.subscribe(p => {
      this.postId = p.get('id')!;
      this.getPost();
    });
  }

  ngAfterViewInit() {
    initFlowbite();
  }

  getPost() {
    this._postService.getPost(this.postId).subscribe({
      next: (res) => {
        this.post = res.data.post;
        this.imagePreview = this.post.image;
        this.body.setValue(this.post.body);
        this.privacy.setValue(this.post.privacy);
        this.imagePreview = this.post.image;
        const index = this.privacyOptions.findIndex(
          p => p.value === this.post.privacy
        );
        if (index !== -1) {
          this.privacyIndex = index;
          this.currentPrivacy = this.privacyOptions[index];
        }
      }
    });
  }

  changePrivacy() {

    this.privacyIndex++;

    if (this.privacyIndex >= this.privacyOptions.length) {
      this.privacyIndex = 0;
    }

    this.currentPrivacy = this.privacyOptions[this.privacyIndex];
    this.privacy.setValue(this.currentPrivacy.value);

  }

  onImageSelect(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.imageFile = file;
    this.isExpanded = true;
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeImage() {
    this.imageFile = null;
    this.imagePreview = null;
  }

  updatePost(e: Event) {
    e.preventDefault();
    this.isUpdating = true;

    const formData = new FormData();
    formData.append('body', this.body.value ?? '');
    formData.append('privacy', this.privacy.value ?? 'public');

    if (this.imageFile) {
      formData.append('image', this.imageFile);
    }

    this._postService.updatePost(this.postId, formData).subscribe({
      next: () => {
        this.isUpdating = false;
        this._router.navigate(['/post-details', this.postId]);
      },
      error: () => {
        this.isUpdating = false;
      }
    });

  }

  toggleBookmark() {
    this._postService.togglePostBookmark(this.post._id).subscribe({
      next: (res) => {
        this.post.bookmarked = res.data.bookmarked;
      },
    });
  }

  cancelUpdate(){
    this._router.navigate(['/post-details', this.postId]);
  }
  
}