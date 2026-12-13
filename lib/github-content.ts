import fs from 'node:fs/promises';
import path from 'node:path';

export type ContentFolder = 'finance' | 'drafts';

const FOLDERS: Record<ContentFolder, string> = {
  finance: path.resolve('content/finance'),
  drafts: path.resolve('content/drafts'),
};

function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || 'main';
  return token && owner && repo ? { token, owner, repo, branch } : null;
}

export async function saveMdxArticle(
  slug: string,
  fullMdxContent: string,
  commitMessage: string,
  folder: ContentFolder = 'finance'
): Promise<{ mode: 'github' | 'local' }> {
  const gh = getGitHubConfig();
  const repoPath = `content/${folder}/${slug}.mdx`;

  if (gh) {
    const apiUrl = `https://api.github.com/repos/${gh.owner}/${gh.repo}/contents/${repoPath}`;
    const headers = {
      Authorization: `Bearer ${gh.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    };

    let sha: string | undefined;
    const existingRes = await fetch(`${apiUrl}?ref=${gh.branch}`, { headers });
    if (existingRes.ok) {
      const existingJson = await existingRes.json();
      sha = existingJson.sha;
    }

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: commitMessage,
        content: Buffer.from(fullMdxContent, 'utf-8').toString('base64'),
        branch: gh.branch,
        ...(sha ? { sha } : {}),
      }),
    });

    if (!putRes.ok) {
      throw new Error(`GitHub save failed (${putRes.status}): ${await putRes.text()}`);
    }

    return { mode: 'github' };
  }

  await fs.mkdir(FOLDERS[folder], { recursive: true });
  await fs.writeFile(path.join(FOLDERS[folder], `${slug}.mdx`), fullMdxContent, 'utf-8');
  return { mode: 'local' };
}

export async function deleteMdxArticle(
  slug: string,
  folder: ContentFolder = 'finance'
): Promise<{ mode: 'github' | 'local' }> {
  const gh = getGitHubConfig();
  const repoPath = `content/${folder}/${slug}.mdx`;

  if (gh) {
    const apiUrl = `https://api.github.com/repos/${gh.owner}/${gh.repo}/contents/${repoPath}`;
    const headers = {
      Authorization: `Bearer ${gh.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    };

    const existingRes = await fetch(`${apiUrl}?ref=${gh.branch}`, { headers });
    if (!existingRes.ok) {
      throw new Error(`File not found on GitHub (${existingRes.status})`);
    }
    const { sha } = await existingRes.json();

    const delRes = await fetch(apiUrl, {
      method: 'DELETE',
      headers,
      body: JSON.stringify({
        message: `chore(admin): remove ${folder}/${slug}`,
        sha,
        branch: gh.branch,
      }),
    });

    if (!delRes.ok) {
      throw new Error(`GitHub delete failed (${delRes.status}): ${await delRes.text()}`);
    }

    return { mode: 'github' };
  }

  await fs.unlink(path.join(FOLDERS[folder], `${slug}.mdx`));
  return { mode: 'local' };
}

export async function promoteDraftToPublished(
  slug: string,
  publishedMdxContent: string
): Promise<{ mode: 'github' | 'local' }> {
  const result = await saveMdxArticle(
    slug,
    publishedMdxContent,
    `feat(editorial): approve and publish ${slug}`,
    'finance'
  );
  await deleteMdxArticle(slug, 'drafts').catch(() => {});
  return result;
}

export async function triggerAutoblogWorkflow(postsPerRun = '2') {
  const gh = getGitHubConfig();
  if (!gh) {
    throw new Error('Configure GITHUB_TOKEN, GITHUB_OWNER, and GITHUB_REPO to trigger workflows.');
  }

  const res = await fetch(
    `https://api.github.com/repos/${gh.owner}/${gh.repo}/actions/workflows/autoblog.yml/dispatches`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${gh.token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ref: gh.branch,
        inputs: {
          posts_per_run: String(postsPerRun),
        },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Workflow dispatch failed (${res.status}): ${await res.text()}`);
  }
}
