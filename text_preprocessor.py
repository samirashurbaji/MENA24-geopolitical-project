
import re

class GeopoliticalTextPreprocessor:
    def __init__(self):
        self.url_pattern     = re.compile(r'http\S+|www\.\S+')
        self.html_pattern    = re.compile(r'<[^>]+>')
        self.mention_pattern = re.compile(r'@\w+')
        self.hashtag_pattern = re.compile(r'#(\w+)')
        self.emoji_pattern   = re.compile('[\U00010000-\U0010ffff]', flags=re.UNICODE)
        self.diacritics      = re.compile(r'[\u0610-\u061A\u064B-\u065F]')
        self.date_pattern    = re.compile(r'\b(\d{1,4})[/\-.](\d{1,2})[/\-.](\d{1,4})\b')
        self.keep_chars      = re.compile(r'[^\w\s\u0600-\u06FF\u0750-\u077F.,!?\u061F\u060C\u061B\-]')

    def clean(self, text):
        text = self.html_pattern.sub(' ', text)
        text = self.url_pattern.sub(' ', text)
        text = self.mention_pattern.sub(' ', text)
        text = self.hashtag_pattern.sub(r'\1', text)
        text = self.emoji_pattern.sub(' ', text)
        text = self.diacritics.sub('', text)
        text = self.date_pattern.sub(r'\1-\2-\3', text)
        text = self.keep_chars.sub(' ', text)
        return ' '.join(text.split()).strip()

    def clean_batch(self, texts):
        return [self.clean(t) for t in texts]
