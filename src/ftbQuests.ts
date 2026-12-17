/**
 * Книга квестов FTB Quests (config/ftbquests/quests/): главы *.snbt + тексты lang/<язык>.snbt → вид для сайта и MCP.
 * Реализация перенесена в @jason1258t/ftb-quests-toolkit/ftbQuests; здесь тонкий ре-экспорт
 * значений (buildQuestBook, chapterOf, questTexts и др.) и типов (Quest, QuestChapter, QuestBook и др.)
 * для прежних потребителей @tfc/core.
 */
export * from '@jason1258t/ftb-quests-toolkit/ftbQuests';
