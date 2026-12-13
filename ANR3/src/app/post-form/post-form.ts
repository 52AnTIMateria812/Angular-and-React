import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { PostService } from '../post.service';
import {
  FormBuilder,        // Сервис для удобного создания форм
  FormGroup,          // Группа контролов (сама форма)
  ReactiveFormsModule, // Модуль, необходимый для работы с реактивными формами
  Validators          // Встроенные валидаторы (required, minLength и т.д.)
} from '@angular/forms';

@Component({
  selector: 'app-post-form',
  standalone: true,
  imports: [ReactiveFormsModule], // Обязательно импортируем для standalone-компонента
  templateUrl: './post-form.html',
  styleUrl: './post-form.css'
})
export class PostFormComponent {
  // Внедряем FormBuilder для декларативного создания формы
  private fb = inject(FormBuilder);
  private postService = inject(PostService);
  private changeDetector = inject(ChangeDetectorRef);

  successMessage = '';
  errorMessage = '';
  isSubmitting = false;

  // Создаём модель формы. Каждый контрол — это поле ввода.
  // Первое значение в массиве — начальное (пустая строка).
  // Второе — массив валидаторов.
  postForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    body: ['', [Validators.required, Validators.minLength(10)]]
  });

  // Геттер для удобного доступа к контролам в шаблоне (для отображения ошибок)
  get title() { return this.postForm.get('title'); }
  get body() { return this.postForm.get('body'); }

  // Сохраняем пост на локальном сервере.
  onSubmit(): void {
    if (this.isSubmitting) return;

    this.successMessage = '';
    this.errorMessage = '';

    if (this.postForm.invalid) {
      this.postForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.postService.addPost(this.postForm.value).subscribe({
      next: () => {
        this.postForm.reset();
        this.successMessage = 'Пост создан';
        this.isSubmitting = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Не удалось создать пост. Проверьте, запущен ли локальный сервер.';
        this.isSubmitting = false;
        this.changeDetector.markForCheck();
      }
    });
  }
}
