cd /home/claude/tickerwise-data && git add -A && (git -c user.email=noreply@anthropic.com -c user.name=Claude commit -qm "$1" || true)
for i in 1 2 3; do
  git pull -q --rebase 2>/dev/null || { git checkout --ours site/bundle.js 2>/dev/null; git add site/bundle.js; [ -z "$(git diff --name-only --diff-filter=U)" ] && GIT_EDITOR=true git rebase --continue >/dev/null || { echo CONFLICT; git status --short | grep '^UU'; exit 1; }; }
  bash kit/bundle.sh >/dev/null && node --check site/bundle.js || exit 1
  git add -A; git -c user.email=noreply@anthropic.com -c user.name=Claude commit -qm "$1 (bundle)" 2>/dev/null
  git push -q && break
done
git status -sb | head -1; git log --oneline -1
