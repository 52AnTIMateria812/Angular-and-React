import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppComponent } from './app';
import { routes } from './app.routes';
import { PostFormComponent } from './post-form/post-form';

const apiUrl = 'http://localhost:3000/posts';

describe('Учебное приложение', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()]
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('показывает все ссылки навигации', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    const links = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('nav a'));
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/', '/contacts', '/posts', '/create', '/post-form'
    ]);
  });

  it('открывает страницу «Контакты» и перенаправляет неизвестный адрес на главную', async () => {
    const harness = await RouterTestingHarness.create('/contacts');
    expect(harness.routeNativeElement?.textContent).toContain('Контакты');
    await harness.navigateByUrl('/missing');
    expect(TestBed.inject(Router).url).toBe('/');
    expect(harness.routeNativeElement?.textContent).toContain('Главная');
  });

  it('загружает посты через API и отображает результат', async () => {
    const harness = await RouterTestingHarness.create('/posts');
    expect(harness.routeNativeElement?.textContent).toContain('Загрузка...');
    TestBed.inject(HttpTestingController).expectOne(apiUrl).flush([
      { id: 1, title: 'Тестовый пост', body: 'Текст тестового поста' }
    ]);
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('h3')?.textContent).toBe('Тестовый пост');
    expect(harness.routeNativeElement?.textContent).not.toContain('Загрузка...');
  });

  it('отображает ошибку при недоступности API', async () => {
    const harness = await RouterTestingHarness.create('/posts');
    TestBed.inject(HttpTestingController).expectOne(apiUrl).flush('Ошибка', {
      status: 503, statusText: 'Service Unavailable'
    });
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Не удалось загрузить посты');
    expect(harness.routeNativeElement?.textContent).not.toContain('Постов пока нет.');
  });

  it('показывает пустое состояние после загрузки пустого списка', async () => {
    const harness = await RouterTestingHarness.create('/posts');
    TestBed.inject(HttpTestingController).expectOne(apiUrl).flush([]);
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Постов пока нет.');
    expect(harness.routeNativeElement?.textContent).not.toContain('Загрузка...');
  });

  it('показывает required-ошибки после касания пустых полей', async () => {
    const harness = await RouterTestingHarness.create('/create');
    for (const selector of ['input', 'textarea']) {
      const field = harness.routeNativeElement?.querySelector(selector) as HTMLElement;
      field.dispatchEvent(new Event('blur'));
    }
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Заголовок обязателен');
    expect(harness.routeNativeElement?.textContent).toContain('Текст обязателен');
  });

  it('проверяет минимальную длину полей и очищает форму после отправки', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/create', PostFormComponent);
    const button = () => harness.routeNativeElement?.querySelector('button') as HTMLButtonElement;
    expect(button().disabled).toBe(true);
    component.postForm.setValue({ title: 'ab', body: 'short' });
    component.postForm.markAllAsTouched();
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Минимум 3 символа');
    expect(harness.routeNativeElement?.textContent).toContain('Минимум 10 символов');
    component.postForm.setValue({ title: 'Новый пост', body: 'Достаточно длинный текст' });
    harness.detectChanges();
    expect(button().disabled).toBe(false);
    button().click();
    harness.detectChanges();
    expect(button().disabled).toBe(true);
    expect(component.title?.value).toBe('Новый пост');
    const request = TestBed.inject(HttpTestingController).expectOne(apiUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ title: 'Новый пост', body: 'Достаточно длинный текст' });
    request.flush({ id: 4, ...request.request.body });
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Пост создан');
    expect(component.title?.value).toBeNull();
    expect(component.body?.value).toBeNull();
    expect(button().disabled).toBe(true);

    await harness.navigateByUrl('/posts');
    TestBed.inject(HttpTestingController).expectOne(apiUrl).flush([
      { id: 4, title: 'Новый пост', body: 'Достаточно длинный текст' }
    ]);
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Новый пост');
  });

  it('сохраняет введённый текст при ошибке POST и позволяет повторить отправку', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/create', PostFormComponent);
    component.postForm.setValue({ title: 'Новый пост', body: 'Достаточно длинный текст' });
    component.onSubmit();
    component.onSubmit();
    const request = TestBed.inject(HttpTestingController).expectOne(apiUrl);
    expect(request.request.method).toBe('POST');
    request.error(new ProgressEvent('error'));
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Не удалось создать пост');
    expect(component.title?.value).toBe('Новый пост');
    expect(component.body?.value).toBe('Достаточно длинный текст');
    expect(harness.routeNativeElement?.textContent).not.toContain('Пост создан');
    expect((harness.routeNativeElement?.querySelector('button') as HTMLButtonElement).disabled).toBe(false);
    component.onSubmit();
    TestBed.inject(HttpTestingController).expectOne(apiUrl).flush({ id: 5, ...component.postForm.value });
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Пост создан');
    expect(harness.routeNativeElement?.textContent).not.toContain('Не удалось создать пост');
  });

  it('удаляет выбранный пост после успешного DELETE-запроса', async () => {
    const harness = await RouterTestingHarness.create('/posts');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(apiUrl).flush([
      { id: 1, title: 'Первый пост', body: 'Первый текст' },
      { id: 2, title: 'Второй пост', body: 'Второй текст' }
    ]);
    harness.detectChanges();
    const button = harness.routeNativeElement?.querySelector('button') as HTMLButtonElement;
    button.click();
    harness.detectChanges();
    expect(button.disabled).toBe(true);
    expect(harness.routeNativeElement?.textContent).toContain('Первый пост');
    const request = http.expectOne(`${apiUrl}/1`);
    expect(request.request.method).toBe('DELETE');
    request.flush({});
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).not.toContain('Первый пост');
    expect(harness.routeNativeElement?.textContent).toContain('Второй пост');
  });

  it('при ошибке удаления оставляет пост и позволяет повторить запрос', async () => {
    const harness = await RouterTestingHarness.create('/posts');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(apiUrl).flush([{ id: 1, title: 'Первый пост', body: 'Первый текст' }]);
    harness.detectChanges();
    const button = harness.routeNativeElement?.querySelector('button') as HTMLButtonElement;
    button.click();
    http.expectOne(`${apiUrl}/1`).error(new ProgressEvent('error'));
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Не удалось удалить пост');
    expect(harness.routeNativeElement?.textContent).toContain('Первый пост');
    expect(button.disabled).toBe(false);
    button.click();
    http.expectOne(`${apiUrl}/1`).flush({});
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Постов пока нет.');
    expect(harness.routeNativeElement?.textContent).not.toContain('Не удалось удалить пост');
  });

});
