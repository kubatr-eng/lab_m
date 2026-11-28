import { Component, OnInit } from '@angular/core';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';

@Component({
  selector: 'app-tasks',
  imports: [
    FormsModule
  ],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {

  tasks: Task[] = [];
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

  this.newTask.completed = false;
  this.newTask.archived = false;

  this.tasksService.post(this.newTask).subscribe(() => {
    this.newTask = {};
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
}
