# bruitage synthetique, une prise = 83 images a 30 i/s ; t=0 de l'attaque a 0,267 s
import numpy as np, wave
SR=44100; D=83/30; n=int(D*SR); s=np.zeros(n); r=np.random.default_rng(2); O=8/30
def T(d): return np.arange(int(d*SR))/SR
def met(t,x,g=1):
    i=int((t+O)*SR); m=min(len(x),n-i); s[i:i+m]+=x[:m]*g
def pb(x,a,b):  # passe-bande par FFT
    f=np.fft.rfftfreq(len(x),1/SR); X=np.fft.rfft(x); return np.fft.irfft(X*(1/(1+(a/np.maximum(f,1))**4))*(1/(1+(f/b)**4)),len(x))
def br(d): return r.standard_normal(int(d*SR))
def souffle(d,f0,f1,k):  # souffle dont la hauteur glisse
    t=T(d); x=pb(br(d),200,6000); p=np.cumsum(f0*(f1/f0)**(t/d))/SR*2*np.pi; return x*np.sin(p)*np.sin(np.pi*(t/d)**k)
def crepite(d,dens,g):
    x=np.zeros(int(d*SR))
    for _ in range(int(d*dens)): i=r.integers(0,len(x)-900); x[i:i+900]+=r.standard_normal(900)*np.exp(-np.arange(900)/r.uniform(60,260))*r.uniform(.3,1)
    return pb(x,1200,9000)*np.linspace(1,.1,len(x))*g
def boum(d,f,g): t=T(d); return np.tanh(2.4*np.sin(2*np.pi*(f*t+f*.11*(1-np.exp(-t*16))*2))*np.exp(-t*4.2/d*1.0))*g
def lame(d,f0,f1): x=souffle(d,f0,f1,.5); t=T(d); return x*.8+pb(br(d),2500,11000)*np.exp(-t*16)*.6
def tinte(f,d,k): t=T(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.51*t)+.3*np.sin(2*np.pi*f*2.76*t))*np.exp(-t*k)
met(.0,souffle(.20,260,1700,2.2),.45); met(.02,crepite(.20,45,.7),.5); met(.05,tinte(2093,.3,14),.14)
met(.20,boum(.45,68,.8),.7); met(.20,pb(br(.3),500,8000)*np.exp(-T(.3)*13),.5); met(.21,souffle(.15,1200,340,.7),.8)
for k,(q,g) in enumerate([(.36,.85),(.46,.9),(.55,1.)]):  # les trois coups
    met(q,lame(.18+.03*(k%3),r.uniform(1500,2600),r.uniform(380,700)),g*.8); met(q+.02,boum(.16,r.uniform(95,140),.6),g*.4); met(q+.02,tinte(r.choice([1568,1760,2093,2349]),.22,20),.07)
met(.65,souffle(.10,2600,260,.6),.8)  # tout se fige
met(.74,boum(1.6,42,1.),1.2); met(.74,pb(br(1.2),60,2600)*np.exp(-T(1.2)*3.8),.85); met(.74,pb(br(.25),1500,12000)*np.exp(-T(.25)*22),.85)
met(.79,lame(.40,1900,240),.8); met(.86,crepite(.40,80,1),.85); met(.90,boum(.7,58,.8),.5); met(.88,pb(br(.8),150,1200)*np.sin(np.pi*T(.8)/.8)*.5,.6)
for _ in range(14): q=r.uniform(1.1,1.95); d=.16; met(q,pb(br(d),90,1400)*np.exp(-T(d)*32),r.uniform(.12,.38))
for _ in range(6): met(r.uniform(.95,1.5),tinte(r.choice([2093,2637,3136]),.3,16),.045)
s=np.tanh(s*1.1); s*=.87/abs(s).max(); s[-1500:]*=np.linspace(1,0,1500)
w=wave.open('son.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((s*32767).astype('<i2').tobytes()); w.close(); print('son',len(s)/SR,abs(s).max())
