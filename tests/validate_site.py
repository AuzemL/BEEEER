"""Vérifie les pages publiées : un h1, des alt, des ancres locales."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PAGES = [
    'index.html',
    'produits.html',
    'service.html',
    'commandes.html',
    'contact.html',
    'FAQ.html',
    'Avis.html',
    'compte.html',
    'mentions.html',
    'merci.html',
    '404.html',
]


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.ids, self.refs, self.errors = set(), [], []
        self.h1 = 0
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'h1':
            self.h1 += 1
        if 'id' in attrs:
            if attrs['id'] in self.ids:
                self.errors.append('id en double : ' + attrs['id'])
            self.ids.add(attrs['id'])
        if tag == 'img' and 'alt' not in attrs:
            self.errors.append('image sans attribut alt')
        if tag in ('a', 'link', 'script', 'img'):
            ref = attrs.get('href') if tag in ('a', 'link') else attrs.get('src')
            if ref:
                self.refs.append(ref)
        if tag == 'source' and attrs.get('srcset'):
            self.refs.extend(part.strip().split()[0] for part in attrs['srcset'].split(','))


def main():
    documents = {name: Page((ROOT / name).read_text(encoding='utf-8')) for name in PAGES}
    errors = []
    for name, page in documents.items():
        errors.extend(f'{name}: {error}' for error in page.errors)
        if page.h1 != 1:
            errors.append(f'{name}: un seul h1 attendu, reçu {page.h1}')
        for ref in page.refs:
            url = urlsplit(ref)
            if url.scheme or url.netloc or ref.startswith('data:'):
                continue
            target = unquote(url.path)
            if not target:
                continue
            path = ROOT / target
            if not path.is_file():
                errors.append(f'{name}: fichier manquant {target}')
            owner = target if target in documents else name
            if url.fragment and owner in documents and unquote(url.fragment) not in documents[owner].ids:
                errors.append(f'{name}: ancre manquante {ref}')
    if errors:
        raise SystemExit('\n'.join(errors))
    print(f'PASS : {len(documents)} pages, h1, alt, ancres et fichiers locaux.')


if __name__ == '__main__':
    main()
