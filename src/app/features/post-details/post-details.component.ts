import { Component, inject, OnInit } from '@angular/core';
import { Post } from '../../core/models/post.interface';
import { Comment } from '../../core/models/comment.interface';
import { ActivatedRoute } from '@angular/router';
import { PostsService } from '../../core/services/posts.service';
import { PostComponent } from '../post/post.component';

@Component({
  selector: 'app-post-details',
  imports: [PostComponent],
  templateUrl: './post-details.component.html',
  styleUrl: './post-details.component.css',
})
export class PostDetailsComponent implements OnInit {
  private readonly _activatedRoute = inject(ActivatedRoute);
  private readonly _postsService = inject(PostsService);

  postId:string = "";
  post!:Post;
  comments:Comment[] = [];

  ngOnInit(): void {
    this._activatedRoute.paramMap.subscribe((p)=>{
      this.postId = p.get('id')!;
      this.getPostDetails();
    });
  }

  getPostDetails(){
    this._postsService.getPost(this.postId).subscribe({
      next:(res) =>{
        this.post = res.data.post;
        console.log(this.post);
      },
      error:(err) =>{
        console.log(err);
      }
    });
  }

}
