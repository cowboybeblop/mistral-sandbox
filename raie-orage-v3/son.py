# bruitage synthetique, une prise = 141 images a 30 i/s ; t=0 de l'attaque a 0,267 s
import numpy as np, wave
SR=44100; D=141/30; n=int(D*SR); s=np.zeros(n); r=np.random.default_rng(2); O=8/30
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
met(.0,souffle(.44,220,1500,2.2),.5); met(.05,crepite(.38,60,.8),.6)
met(.42,boum(.6,62,.8),.75); met(.42,pb(br(.4),500,8000)*np.exp(-T(.4)*13),.5); met(.42,crepite(.5,70,1),.7)
met(.46,souffle(.5,900,260,.7),.7); t=T(.35); met(.80,np.sin(2*np.pi*1760*t)*np.exp(-t*12)+.5*np.sin(2*np.pi*2637*t)*np.exp(-t*15),.16)
met(1.0,souffle(.36,300,2200,2.6),.9)
met(1.34,boum(1.9,44,1.),1.15); met(1.34,pb(br(1.5),60,2600)*np.exp(-T(1.5)*3.4),.85); met(1.34,pb(br(.25),1500,12000)*np.exp(-T(.25)*22),.8)
met(1.40,crepite(1.2,65,1),.8); met(1.5,pb(br(1.4),120,900)*np.sin(np.pi*T(1.4)/1.4)*.5,.6)
for _ in range(16): q=r.uniform(1.9,3.1); d=.16; met(q,pb(br(d),90,1400)*np.exp(-T(d)*32),r.uniform(.15,.42))
s=np.tanh(s*1.1); s*=.87/abs(s).max(); s[-1500:]*=np.linspace(1,0,1500)
w=wave.open('son.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((s*32767).astype('<i2').tobytes()); w.close(); print('son',len(s)/SR,abs(s).max())
