#!/usr/bin/env python3
"""Upload a finished short to YouTube with its metadata (shorts/<name>/youtube.json), through the official
YouTube Data API v3.

One-time setup (see references/youtube_upload.md):
  1. A Google Cloud project with "YouTube Data API v3" enabled, an OAuth client of type "Desktop app",
     its JSON saved as ~/.config/cartoon-shorts-kit/client_secret.json
  2. .venv/bin/python scripts/youtube_upload.py --auth      (opens the browser once; you sign in and allow)

Every upload:
  .venv/bin/python scripts/youtube_upload.py alcatraz            # dry run: lints and shows what would be sent
  .venv/bin/python scripts/youtube_upload.py alcatraz --yes      # uploads (privacy from youtube.json, default private)
  options: --privacy private|unlisted|public   --publish-at 2026-12-20T15:00:00Z   --force (upload again)

Nothing is uploaded without --yes, and nothing to any channel but the one named in youtube.json ("channel").
  .venv/bin/python scripts/youtube_upload.py --whoami         # which channel the saved sign-in belongs to
 The result (video id, link) goes to shorts/<name>/youtube_uploaded.json, and a
second upload of the same short is refused unless --force. The token stays outside the project, in
~/.config/cartoon-shorts-kit/youtube_token.json (delete it to sign out).
"""
import argparse, json, os, random, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONF = os.path.expanduser(os.environ.get("CSK_YT_CONFIG", "~/.config/cartoon-shorts-kit"))
SECRET, TOKEN = os.path.join(CONF, "client_secret.json"), os.path.join(CONF, "youtube_token.json")
# upload + read-only (read-only lets us check WHICH channel the sign-in belongs to before uploading)
SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"]
RETRY_STATUS = {500, 502, 503, 504}


def credentials(interactive):
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    creds = Credentials.from_authorized_user_file(TOKEN, SCOPES) if os.path.isfile(TOKEN) else None
    granted = json.load(open(TOKEN)).get("scopes", []) if creds else []
    if creds and not set(SCOPES) <= set(granted):
        creds = None  # an older token without the read-only scope: sign in again
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
    if not creds or not creds.valid:
        if not interactive:
            sys.exit(f"not signed in: run  .venv/bin/python scripts/youtube_upload.py --auth")
        if not os.path.isfile(SECRET):
            sys.exit(f"missing {SECRET}: create a Desktop OAuth client (references/youtube_upload.md) and save its JSON there")
        from google_auth_oauthlib.flow import InstalledAppFlow
        creds = InstalledAppFlow.from_client_secrets_file(SECRET, SCOPES).run_local_server(port=0, prompt="consent")
    os.makedirs(CONF, exist_ok=True)
    with open(TOKEN, "w") as fh:
        fh.write(creds.to_json())
    os.chmod(TOKEN, 0o600)
    return creds


def norm(h):
    return (h or "").strip().lower().lstrip("@")


def my_channel(youtube):
    from googleapiclient.errors import HttpError
    try:
        items = youtube.channels().list(part="snippet", mine=True).execute().get("items", [])
    except HttpError as e:
        if e.resp.status == 403 and "insufficient" in str(e).lower():
            os.remove(TOKEN)  # an old upload-only sign-in: it cannot say which channel it is
            sys.exit("the saved sign-in cannot read the channel name (older, upload-only). Run --auth again.")
        raise
    if not items:
        sys.exit("this sign-in has no YouTube channel")
    c = items[0]
    return {"id": c["id"], "title": c["snippet"]["title"], "handle": c["snippet"].get("customUrl", "")}


def body_of(m, a):
    privacy = a.privacy or m.get("privacyStatus", "private")
    publish_at = a.publish_at or m.get("publishAt")
    if publish_at:
        privacy = "private"  # YouTube publishes a scheduled video at publishAt; it must be uploaded private
    snippet = {k: m[k] for k in ("title", "description", "tags", "categoryId", "defaultLanguage", "defaultAudioLanguage") if m.get(k)}
    status = {"privacyStatus": privacy, "selfDeclaredMadeForKids": bool(m.get("madeForKids", False)),
              "license": m.get("license", "youtube"), "embeddable": m.get("embeddable", True)}
    if "containsSyntheticMedia" in m:
        status["containsSyntheticMedia"] = bool(m["containsSyntheticMedia"])
    if publish_at:
        status["publishAt"] = publish_at
    return {"snippet": snippet, "status": status}


def upload(youtube, path, body):
    from googleapiclient.http import MediaFileUpload
    from googleapiclient.errors import HttpError
    media = MediaFileUpload(path, mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True)
    req = youtube.videos().insert(part="snippet,status", body=body, media_body=media)
    resp, tries = None, 0
    while resp is None:
        try:
            status, resp = req.next_chunk()
            if status:
                print(f"  uploaded {status.progress() * 100:.0f}%", flush=True)
        except HttpError as e:
            if e.resp.status not in RETRY_STATUS:
                raise
            tries += 1
        except (ConnectionError, TimeoutError, OSError):
            tries += 1
        else:
            continue
        if tries > 8:
            sys.exit("upload failed after 8 retries")
        wait = min(64, 2 ** tries) * random.random() + 1
        print(f"  network problem, retrying in {wait:.0f} s", flush=True)
        time.sleep(wait)
    return resp


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("short", nargs="?", help="folder name under shorts/ (with a youtube.json)")
    ap.add_argument("--auth", action="store_true", help="sign in once and save the token (pick the right channel in the browser)")
    ap.add_argument("--whoami", action="store_true", help="show which channel the saved sign-in uploads to")
    ap.add_argument("--yes", action="store_true", help="really upload (otherwise a dry run)")
    ap.add_argument("--privacy", choices=["private", "unlisted", "public"])
    ap.add_argument("--publish-at", help="schedule: ISO 8601 UTC time, e.g. 2026-12-20T15:00:00Z (uploads private)")
    ap.add_argument("--force", action="store_true", help="upload again even if this short was uploaded before")
    ap.add_argument("--meta", default="youtube", help="metadata file name in the short's folder (youtube_eng → youtube_eng.json, recorded in youtube_eng_uploaded.json): a second version of a short")
    a = ap.parse_args()
    if a.auth:
        if os.path.isfile(TOKEN):
            os.remove(TOKEN)  # a fresh sign-in, so the channel chooser appears again
        creds = credentials(True)
        from googleapiclient.discovery import build
        c = my_channel(build("youtube", "v3", credentials=creds, cache_discovery=False))
        print(f"signed in as channel: {c['title']} ({c['handle']}); token saved to {TOKEN}")
        return
    if a.whoami:
        from googleapiclient.discovery import build
        c = my_channel(build("youtube", "v3", credentials=credentials(False), cache_discovery=False))
        print(f"channel: {c['title']}  handle: {c['handle']}  id: {c['id']}")
        return
    if not a.short:
        ap.error("name the short, e.g.  alcatraz")
    meta_path = os.path.join(ROOT, "shorts", a.short, f"{a.meta}.json")
    done_path = os.path.join(ROOT, "shorts", a.short, f"{a.meta}_uploaded.json")
    if subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "youtube_meta.py"), a.short, a.meta]).returncode:
        sys.exit("metadata lint failed: fix youtube.json first")
    with open(meta_path, encoding="utf-8") as fh:
        m = json.load(fh)
    body, video = body_of(m, a), os.path.join(ROOT, m["file"])
    if os.path.isfile(done_path) and not a.force:
        with open(done_path) as fh:
            prev = json.load(fh)
        sys.exit(f"already uploaded: {prev.get('url')} (use --force to upload again)")
    print("\nwould upload" if not a.yes else "\nuploading", f"{m['file']} ({os.path.getsize(video) / 1e6:.1f} MB)")
    print(json.dumps(body, indent=2, ensure_ascii=False))
    if not a.yes:
        print("\ndry run: nothing sent. Add --yes to upload.")
        return
    from googleapiclient.discovery import build
    youtube = build("youtube", "v3", credentials=credentials(False), cache_discovery=False)
    c, want = my_channel(youtube), m.get("channel")
    if not want:
        sys.exit('youtube.json has no "channel" (e.g. "@plottwist2407"): refusing to upload to an unnamed channel')
    if norm(want) not in (norm(c["handle"]), norm(c["id"])):
        sys.exit(f"WRONG CHANNEL: signed in as {c['title']} ({c['handle']}), youtube.json says {want}. "
                 f"Run --auth again and pick {want} in the browser. Nothing uploaded.")
    print(f"channel check: {c['title']} ({c['handle']}) OK")
    resp = upload(youtube, video, body)
    vid = resp["id"]
    out = {"channel": c["handle"] or c["title"], "id": vid, "url": f"https://youtube.com/shorts/{vid}", "studio": f"https://studio.youtube.com/video/{vid}/edit",
           "privacy": resp.get("status", {}).get("privacyStatus"), "uploadStatus": resp.get("status", {}).get("uploadStatus"),
           "title": resp.get("snippet", {}).get("title"), "file": m["file"], "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
    with open(done_path, "w") as fh:
        json.dump(out, fh, indent=2)
    print(json.dumps(out, indent=2))
    if out["privacy"] != body["status"]["privacyStatus"]:
        print("note: YouTube set a different privacy than asked. Uploads from an unverified API project stay private until the project passes Google's audit.")


if __name__ == "__main__":
    main()
