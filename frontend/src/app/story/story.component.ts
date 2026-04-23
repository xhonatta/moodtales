import { Component, OnInit, AfterViewChecked, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, Message } from '../services/chat.service';

@Component({
  selector: 'app-story',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './story.component.html',
  styleUrls: ['./story.component.css']
})
export class StoryComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesEnd') messagesEnd!: ElementRef;

  genre = 'aventura';
  character = '';
  scenario = '';
  userInput = '';
  messages: Message[] = [];
  isLoading = false;
  error = '';
  storyStarted = false;

  genreEmojis: Record<string, string> = {
    aventura: '⚔️', terror: '👻', romance: '💕',
    misterio: '🔍', comedia: '😂', fantasia: '🧙'
  };

  genreLabels: Record<string, string> = {
    aventura: 'Aventura', terror: 'Terror', romance: 'Romance',
    misterio: 'Mistério', comedia: 'Comédia', fantasia: 'Fantasia'
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private chatService: ChatService
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.genre = params['genre'] || 'aventura';
      this.character = params['character'] || '';
      this.scenario = params['scenario'] || '';
      this.startStory();
    });
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom() {
    try { this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' }); } catch {}
  }

  startStory() {
    const initialPrompt = `Inicie uma história de ${this.genre} com o personagem: ${this.character}. Cenário: ${this.scenario}. Comece de forma envolvente e deixe a história aberta para eu participar.`;
    this.sendToAI(initialPrompt);
    this.storyStarted = true;
  }

  sendMessage() {
    if (!this.userInput.trim() || this.isLoading) return;
    const text = this.userInput.trim();
    this.userInput = '';
    this.messages.push({ role: 'user', content: text });
    this.sendToAI(text);
  }

  sendSuggestion(suggestion: string) {
    if (this.isLoading) return;
    this.messages.push({ role: 'user', content: suggestion });
    this.sendToAI(suggestion);
  }

  sendToAI(text: string) {
    this.isLoading = true;
    this.error = '';

    const allMessages: Message[] = [...this.messages];
    if (this.messages.length === 0 || this.messages[this.messages.length - 1].role !== 'user') {
      allMessages.push({ role: 'user', content: text });
    }

    this.chatService.sendMessage({
      messages: allMessages,
      genre: this.genre,
      character: this.character,
      scenario: this.scenario
    }).subscribe({
      next: (res) => {
        this.messages.push({ role: 'assistant', content: res.response });
        this.isLoading = false;
      },
      error: (err) => {
        this.error = err.error?.detail || 'Erro ao conectar com o servidor.';
        this.isLoading = false;
      }
    });
  }

  exportStory() {
    const storyText = this.messages
      .map(m => m.role === 'user' ? `[Você]: ${m.content}` : `[MoodTales]: ${m.content}`)
      .join('\n\n');
    const header = `=== MoodTales ===\nGênero: ${this.genreLabels[this.genre]}\nPersonagem: ${this.character}\nCenário: ${this.scenario}\n\n`;
    const blob = new Blob([header + storyText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'minha-historia.txt'; a.click();
    URL.revokeObjectURL(url);
  }

  goHome() { this.router.navigate(['/']); }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
