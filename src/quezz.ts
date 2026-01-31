import { Quiz } from '../types';
// 5RHSYCYqLVihiIyV
// Centralized quizzes data for the app. Exported so pages/components can import
// only the data they need. Keep this file focused on content and simple helpers.

export const QUIZZES: Quiz[] = [
	{
		id: '1',
		title: 'Explorando o Cosmos',
		description: 'Teste seus conhecimentos sobre as estrelas, planetas e galáxias distantes.',
		category: 'Ciência',
		image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&q=80&w=400',
		questions: [
			{ id: 'q1', text: 'Qual é o maior planeta do nosso sistema solar?', options: ['Marte', 'Saturno', 'Júpiter', 'Netuno'], correctAnswer: 2 },
			{ id: 'q2', text: 'Qual galáxia é a vizinha mais próxima da Via Láctea?', options: ['Andrômeda', 'Triângulo', 'Sombreiro', 'Redemoinho'], correctAnswer: 0 },
			{ id: 'q3', text: 'Quem foi o primeiro homem a pisar na Lua?', options: ['Buzz Aldrin', 'Yuri Gagarin', 'Neil Armstrong', 'John Glenn'], correctAnswer: 2 },
			{ id: 'q4', text: 'O que é um Buraco Negro?', options: ['Estrela morta', 'Região de gravidade infinita', 'Planeta sem luz', 'Nuvem de gás'], correctAnswer: 1 },
			{ id: 'q5', text: 'Qual planeta é o Planeta Vermelho?', options: ['Vênus', 'Marte', 'Mercúrio', 'Plutão'], correctAnswer: 1 }
		]
	},
	{
		id: '2',
		title: 'Império Romano',
		description: 'Mergulhe na história de uma das civilizações mais influentes.',
		category: 'História',
		image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&q=80&w=400',
		questions: [
			{ id: 'h1', text: 'Quem foi o primeiro imperador romano?', options: ['Júlio César', 'Augusto', 'Nero', 'Trajano'], correctAnswer: 1 },
			{ id: 'h2', text: 'Onde ocorriam as lutas de gladiadores?', options: ['Panteão', 'Fórum', 'Coliseu', 'Circo Máximo'], correctAnswer: 2 },
			{ id: 'h3', text: 'Qual rio banha a cidade de Roma?', options: ['Rio Pó', 'Rio Tibre', 'Rio Arno', 'Rio Rubicão'], correctAnswer: 1 },
			{ id: 'h4', text: 'Qual era a língua oficial de Roma?', options: ['Grego', 'Italiano', 'Latim', 'Espanhol'], correctAnswer: 2 },
			{ id: 'h5', text: 'Rômulo e Remo foram criados por:', options: ['Um urso', 'Uma loba', 'Um pastor', 'Um leão'], correctAnswer: 1 }
		]
	}
];

export function getQuizzes(): Quiz[] {
	return QUIZZES;
}

export function getQuizById(id: string): Quiz | undefined {
	return QUIZZES.find((q) => q.id === id);
}
