import { Component, inject } from '@angular/core';
import { Post } from '../../../../core/models/post.interface';
import { PostsService } from '../../../../core/services/posts.service';
import { PostComponent } from '../../../post/post.component';
import { initFlowbite } from 'flowbite';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-feed-content',
  imports: [PostComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './feed-content.component.html',
  styleUrl: './feed-content.component.css',
})
export class FeedContentComponent {
  private readonly _postsService = inject(PostsService);
  posts: Post[] = [];
  sharedPosts: Post[] = [];
  loggedUser: any = JSON.parse(localStorage.getItem('user') || '{}');

  body = new FormControl('');
  privacy = new FormControl('public');
  imageFile!: File | null;
  imagePreview: string | null = null;
  isExpanded: Boolean = false;
  isLoading: Boolean = false;

  privacyOptions = [
    {
      value: 'public',
      label: 'Public',
      icon: 'fa-solid fa-earth-americas text-blue-500',
    },
    {
      value: 'following',
      label: 'Following',
      icon: 'fa-solid fa-user-group text-green-500',
    },
    {
      value: 'only_me',
      label: 'Only Me',
      icon: 'fa-solid fa-lock text-gray-500',
    },
  ];
  privacyIndex: number = 0;
  currentPrivacy = this.privacyOptions[0];
  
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

  createPost(e: Event) {
    e.preventDefault();

    const formData = new FormData();
    formData.append('body', this.body.value ?? '');
    formData.append('privacy', this.privacy.value ?? 'public');
    if (this.imageFile) {
      formData.append('image', this.imageFile);
    }
    this._postsService.createPost(formData).subscribe({
      next: (response) => {
        // this.posts.unshift(response.data.post);
        this.getAllPosts();
        this.body.reset();
        this.privacy.reset('public');
        this.removeImage();
      },
      error: (error) => {
        console.error('Error creating post:', error);
      },
    });
  }

  ngOnInit(): void {
    this.getAllPosts();
    initFlowbite();
  }

  getAllPosts(): void {
    this.isLoading = true;
    this._postsService.getPosts().subscribe({
      next: (response) => {
        this.posts = response.data.posts;
        this.sharedPosts = this.posts.filter(p => p.isShare)
      },
      error: (error) => {
        console.error('Error fetching posts:', error);
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }
}
