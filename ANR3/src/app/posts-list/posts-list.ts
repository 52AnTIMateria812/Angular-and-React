import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PostService, Post } from '../post.service';

@Component({
  selector: 'app-posts-list',
  standalone: true,
  imports: [],
  templateUrl: './posts-list.html',
  styleUrl: './posts-list.css'
})
export class PostsListComponent implements OnInit {
  private postService = inject(PostService);
  private changeDetector = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  posts: Post[] = [];
  isLoading = true;
  errorMessage = '';
  deletingIds = new Set<number>();

  ngOnInit(): void {
    this.postService.getPosts().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
        this.posts = data;
        this.isLoading = false;
        // Уведомляем Angular об изменении обычных свойств после HTTP-запроса.
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Не удалось загрузить посты. Проверьте, запущен ли локальный сервер.';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  deletePost(id: number): void {
    if (this.deletingIds.has(id)) return;

    this.errorMessage = '';
    this.deletingIds.add(id);
    this.postService.deletePost(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.posts = this.posts.filter((post) => post.id !== id);
        this.deletingIds.delete(id);
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Не удалось удалить пост. Проверьте, запущен ли локальный сервер.';
        this.deletingIds.delete(id);
        this.changeDetector.markForCheck();
      }
    });
  }
}
