import { Component, inject, OnInit } from '@angular/core';
import { PostComponent } from '../post/post.component';
import { Post } from '../../core/models/post.interface';
import { initFlowbite } from 'flowbite';
import { UserService } from '../../core/auth/services/user.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { User } from '../../core/models/user.interface';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PostsService } from '../../core/services/posts.service';

@Component({
  selector: 'app-profile',
  imports: [PostComponent, RouterLink, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private readonly _userService = inject(UserService);
  private readonly _activatedRoute = inject(ActivatedRoute);
  private readonly _postService = inject(PostsService);

  loggedUser: any = JSON.parse(localStorage.getItem('user') || '{}');

  userId = '';
  user!: User;

  posts: Post[] = [];
  sharedPosts: Post[] = [];

  photos: string[] = [];

  activeTab: 'posts' | 'about' | 'photos' | 'friends' = 'posts';

  isLoading = false;
  postsLoading = false;

  isProfileOwner = false;
  isFollowing = false;
  showPhotoMenu = false;

  body = new FormControl('');

  privacy = new FormControl('public');
  imageFile!: File | null;
  imagePreview: string | null = null;
  isExpanded: Boolean = false;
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

  ngOnInit(): void {
    this._activatedRoute.paramMap.subscribe((p) => {
      this.userId = p.get('id')!;
      this.isProfileOwner = this.userId === this.loggedUser._id;
      this.getProfile();
    });
    initFlowbite();
  }

  getProfile(): void {
    this.isLoading = true;

    const request = this.isProfileOwner
      ? this._userService.getMyProfile()
      : this._userService.getUserProfile(this.userId);

    request.subscribe({
      next: (res) => {
        this.user = res.data.user;
        this.isFollowing = this.user.followers?.includes(this.loggedUser._id);
        this.getUserPosts(this.user._id);
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  getUserPosts(userId: string): void {
    this.postsLoading = true;

    this._userService.getUserPosts(userId).subscribe({
      next: (res) => {
        this.posts = res.data.posts;
        this.sharedPosts = this.posts.filter((p) => p.isShare);
        this.photos = this.posts.filter((p) => p.image).map((p) => p.image);
      },
      complete: () => {
        this.postsLoading = false;
      },
    });
  }

  setTab(tab: 'posts' | 'about' | 'photos' | 'friends') {
    this.activeTab = tab;
  }

  toggleFollow() {
    this._userService.toggleFollowUser(this.user._id).subscribe({
      next: (res) => {
        this.isFollowing = res.data.following;
        if (this.isFollowing) this.user.followersCount++;
        else this.user.followersCount--;
      },
    });
  }

  uploadCover(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('cover', file);
    this._userService.uploadCoverPhoto(formData).subscribe({
      next: (res) => {
        this.user.cover = res.data.cover;
      },
    });
  }

  uploadPhoto(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('photo', file);
    this._userService.uploadProfilePhoto(formData).subscribe({
      next: (res) => {
        this.user.photo = res.data.photo;
        this.showPhotoMenu = false;
      },
    });
  }

  viewPhoto() {
    window.open(this.user.photo, '_blank');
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

  createPost(e: Event) {
    e.preventDefault();

    const formData = new FormData();
    formData.append('body', this.body.value ?? '');
    formData.append('privacy', this.privacy.value ?? 'public');
    if (this.imageFile) {
      formData.append('image', this.imageFile);
    }
    this._postService.createPost(formData).subscribe({
      next: (response) => {
        this.getProfile();
        this.body.reset();
        this.privacy.reset('public');
        this.removeImage();
      },
      error: (error) => {
        console.error('Error creating post:', error);
      },
    });
  }

}
