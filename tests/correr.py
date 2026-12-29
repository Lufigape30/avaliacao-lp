"""Corre todos os testes automáticos (Playwright). Sai com erro se algum falhar."""
import subprocess,sys,glob,os
aqui=os.path.dirname(os.path.abspath(__file__));falhas=[]
for t in sorted(glob.glob(os.path.join(aqui,'teste_*.py'))):
    r=subprocess.run([sys.executable,t],capture_output=True,text=True,timeout=600)
    ok=r.returncode==0 and('Traceback' not in r.stderr or r.stderr.strip().endswith('CancelledError'))  # pedidos em curso ao fechar o navegador
    print(('✓ ' if ok else '✗ ')+os.path.basename(t))
    if not ok:falhas.append(t);print(r.stdout[-1500:],r.stderr[-3000:])
sys.exit(1 if falhas else 0)
