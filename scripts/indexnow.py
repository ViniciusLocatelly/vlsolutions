"""Avisa o IndexNow (Bing, Copilot, Yandex e outros) das paginas que mudaram.

Uso: python3 scripts/indexnow.py <commit_antes> <commit_depois>
     python3 scripts/indexnow.py --todas   (manda todas as paginas do sitemap)
"""
import json, re, subprocess, sys, urllib.request

HOST = "vlsolutions.com.br"
CHAVE = "fc81714a05a0ea9c5a83d5f2c5fe7987"
FORA = {"equipe.html"}  # paginas noindex


def url_de(caminho):
    if not caminho.endswith(".html") or caminho.split("/")[-1] in FORA:
        return None
    if caminho == "index.html":
        return f"https://{HOST}/"
    if caminho.endswith("/index.html"):
        return f"https://{HOST}/{caminho[:-10]}"
    return f"https://{HOST}/{caminho}"


def do_sitemap():
    xml = open("sitemap.xml", encoding="utf-8").read()
    return re.findall(r"<loc>([^<]+)</loc>", xml)


def mudadas(antes, depois):
    if not antes or set(antes) == {"0"}:
        return do_sitemap()
    saida = subprocess.run(["git", "diff", "--name-only", "--diff-filter=AMR", antes, depois],
                           capture_output=True, text=True, check=True).stdout.split()
    urls = [u for u in (url_de(c) for c in saida) if u]
    if "sitemap.xml" in saida:
        urls += do_sitemap()
    return sorted(set(urls))


def main():
    urls = do_sitemap() if sys.argv[1:] == ["--todas"] else mudadas(sys.argv[1], sys.argv[2])
    if not urls:
        print("Nenhuma pagina mudou. Nada a avisar.")
        return
    corpo = json.dumps({"host": HOST, "key": CHAVE,
                        "keyLocation": f"https://{HOST}/{CHAVE}.txt",
                        "urlList": urls[:10000]}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=corpo,
                                 headers={"Content-Type": "application/json; charset=utf-8"})
    with urllib.request.urlopen(req, timeout=30) as r:
        print(f"IndexNow respondeu {r.status} para {len(urls)} pagina(s):")
    for u in urls:
        print(" ", u)


if __name__ == "__main__":
    main()
