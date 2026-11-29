import { Component, OnInit } from '@angular/core';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-tasks',
  imports: [
    FormsModule, MatButtonModule, MatCheckboxModule, MatFormFieldModule,
    MatInputModule, MatDatepickerModule, MatNativeDateModule, MatCardModule
  ],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {

  tasks: Task[] = [];
  deadlineDate: Date | null = null;
  newTask: Task = {};

  constructor(private tasksService: TasksService) {
  }

  ngOnInit(): void {
    this.tasksService.index().subscribe(tasks => {
      this.tasks = tasks;
    });
  }

  addTask(): void {

    if (!this.newTask.title?.trim()) {
      return;
    }

    if (this.deadlineDate) {
      const d = this.deadlineDate;

      this.newTask.deadline =
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,
          '0')}-${String(d.getDate()).padStart(2, '0')}`;

    } else {
      this.newTask.deadline = undefined;
    }

    this.newTask.completed = false;
    this.newTask.archived = false;

    this.tasksService.post(this.newTask).subscribe(() => {
      this.newTask = {};
      this.deadlineDate = null;
      this.ngOnInit();
    });
  }

  handleChange(task: Task): void {

    this.tasksService.put(task).subscribe({
      error: err => {
        alert(err.message);
        this.ngOnInit();
      }
    });
  }
  archiveCompleted(): void {

    const observables: Observable<Task>[] = [];

    for (const task of this.tasks) {

      if (!task.completed) {
        continue;
      }
      task.archived = true;
      observables.push(this.tasksService.put(task));
    }
    if (observables.length === 0) {
      return;
    }
    forkJoin(observables).subscribe({
      next: () => {
        this.ngOnInit();
      },
      error: err => {
        alert(err.message);
        this.ngOnInit();
      }
    });
  }
  canAddTask(): boolean {
    return !!this.newTask.title?.trim();
  }

  canArchiveCompleted(): boolean {
    return this.tasks.some(task => task.completed === true);
  }

}
