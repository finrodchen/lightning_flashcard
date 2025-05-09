export const parseCSVFile = (e, onParsed) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (evt) => {
    const lines = evt.target.result.split(/\r?\n/);
    const parsedCards = [];
    const errors = [];

    lines.forEach((line, idx) => {
      const [question, answer, category] = line.split(',');
      if (!question || !answer || !category) {
        errors.push(`第 ${idx + 1} 行格式錯誤`);
      } else {
        parsedCards.push({ question: question.trim(), answer: answer.trim(), category: category.trim() });
      }
    });

    onParsed(parsedCards, errors);
  };
  reader.readAsText(file);
};

export const exportCSVFile = (cards) => {
  const csvContent = cards.map(c => `${c.question},${c.answer},${c.category}`).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'flashcards.csv';
  link.click();
};
