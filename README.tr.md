# Yapay zekâ kod ajanları için Oracle APEX becerileri

Gerçek proje çalışmasından alınmış iki pratik beceri. Claude Code, başka ajanlar veya geliştiriciler bunları herhangi bir APEX uygulamasında kullanabilir.

| Beceri | Ne yapar |
|---|---|
| [apex-responsive-report](skills/apex-responsive-report/SKILL.md) | Tek bir etkileşimli rapor: geniş ekranda tablo, telefonda kartlar; filtreler, vurgular ve gizli sütunlar kartlara taşınır |
| [apex-ai-report](skills/apex-ai-report/SKILL.md) | Etkileşimli raporda doğal dille istekler; açma/kapama anahtarı, aylık bütçe, kullanıcı başına günlük sınır, kullanım kaydı ve test seti ile |

## Kullanım
- **Claude Code, tüm projeler:** `skills/` içinden bir klasörü `~/.claude/skills/` içine kopyala.
- **Claude Code, tek proje:** depodaki `.claude/skills/` içine kopyala.
- **Diğer ajanlar veya geliştiriciler:** `SKILL.md` dosyasını aç ve adımları izle. Kod `files/` içinde.

`files/` içindeki adlar örnektir, kendi adlarınla değiştir. Her şeyi önce bir geliştirme uygulamasında dene.

## Üç dil
Akıllı arama, raporun tek bir açıklamasıyla Türkçe, Arapça ve İngilizce istekleri anlar. Ret mesajları ve notlar Text Messages üzerinden oturum dilinde görünür. Ayrıntılar `skills/apex-ai-report/SKILL.md` içindeki "More than one language" bölümünde.

## Neler test edildi
[TESTING.md](TESTING.md) canlı bir uygulamada, yalnızca birim testleriyle test edilenleri ve bilinen sınırları listeler.

## Lisans
MIT. Bkz. [LICENSE](LICENSE).
