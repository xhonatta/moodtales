import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, Genre } from '../services/chat.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  genres: Genre[] = [];
  selectedGenre = 'aventura';
  character = '';
  scenario = '';

  constructor(private chatService: ChatService, private router: Router) {}

  ngOnInit() {
    this.chatService.getGenres().subscribe({
      next: (data) => this.genres = data.genres,
      error: () => {
        this.genres = [
          { id: 'aventura', label: 'Aventura', emoji: '⚔️' },
          { id: 'terror', label: 'Terror', emoji: '👻' },
          { id: 'romance', label: 'Romance', emoji: '💕' },
          { id: 'misterio', label: 'Mistério', emoji: '🔍' },
          { id: 'comedia', label: 'Comédia', emoji: '😂' },
          { id: 'fantasia', label: 'Fantasia', emoji: '🧙' },
        ];
      }
    });
  }

  selectGenre(id: string) {
    this.selectedGenre = id;
  }

  startStory() {
    if (!this.character.trim() || !this.scenario.trim()) return;
    this.router.navigate(['/story'], {
      queryParams: {
        genre: this.selectedGenre,
        character: this.character,
        scenario: this.scenario,
      }
    });
  }
}
