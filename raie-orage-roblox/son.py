import numpy as np, wave
SR=44100; D=5.633; rng=np.random.default_rng(5); y=np.zeros(int(D*SR))
def T(d): return np.arange(int(d*SR))/SR
def br(n,lo,hi):
    x=np.fft.rfft(rng.normal(size=n)); f=np.fft.rfftfreq(n,1/SR); x*=(1/(1+(f/hi)**4))*(1-1/(1+(f/lo)**4)); z=np.fft.irfft(x,n); return z/np.abs(z).max()
def put(t,s,v):
    t=t+.3-(0 if t==0 else .55 if t>=3.4 else .45); i=int(t*SR); m=min(len(s),len(y)-i); y[i:i+m]+=v*s[:m]
def boum(f0,f1,d,k): t=T(d); return np.sin(2*np.pi*(f1*t+(f0-f1)/k*(1-np.exp(-t*k))))*np.exp(-t/(d/4))
def craq(d,dens): # crepitement electrique
    n=int(d*SR); z=br(n,1500,9000); g=np.zeros(n)
    for p in rng.integers(0,n,int(dens*d)): m=min(n-p,900); g[p:p+m]+=np.exp(-np.arange(m)/180)
    return z*np.clip(g,0,1.2)
n=int(D*SR); put(0,br(n,200,900)*(.6+.4*np.sin(T(D+.01)[:n]*1.7)),.045)               # mer
t=T(.62); u=t/.62; put(.5,np.sin(2*np.pi*np.cumsum(90+420*u**2)/SR)*u**1.5*.6+br(len(t),700,5000)*u**2*.5,.3); put(.55,craq(.55,40),.4)
put(1.12,boum(150,42,.6,30),.85); put(1.12,br(int(.3*SR),200,3500)*np.exp(-T(.3)/.05),.6)
t=T(.5); put(1.2,br(len(t),150,1400)*np.sin(np.pi*t/.5)**1.2,.4)                     # l'ombre file
t=T(.36); u=t/.36; put(1.6,br(len(t),300,2200)*u**3+.4*np.sin(2*np.pi*np.cumsum(60+160*u)/SR)*u**2,.5)
put(1.98,boum(120,34,1.1,16),.95); put(1.98,br(int(1.2*SR),120,4200)*np.exp(-T(1.2)/.3),.55); put(2.0,craq(1.2,45),.45)
t=T(1.15); u=t/1.15; f=92+46*np.sin(np.pi*u)**1.5; c=sum(a*np.sin(2*np.pi*np.cumsum(f*h+3*np.sin(2*np.pi*5.5*t))/SR) for h,a in ((1,1),(2,.6),(3.01,.45),(4.98,.18))); put(2.62,c/2*np.sin(np.pi*u)**.6,.42) # cri de la raie
for q in (2.62,2.95,3.3): put(q,craq(.22,70),.4); put(q,br(int(.9*SR),60,420)*np.exp(-T(.9)/.28),.3)
t=T(.24); u=t/.24; put(3.5,(np.sin(2*np.pi*np.cumsum(1700-1250*u)/SR)*.35+br(len(t),500,5000))*u**1.6,.55)
put(3.72,br(int(.12*SR),900,9000)*np.exp(-T(.12)/.02),.8); put(3.72,boum(260,70,.13,30),.6)
put(3.85,boum(130,28,2.2,10),1.25); put(3.85,br(int(2.2*SR),50,2600)*np.exp(-T(2.2)/.42),.9); put(3.87,craq(1.1,60),.6)
for i in range(9): put(4.45+.09*i+rng.random()*.05,br(int(.12*SR),200,1300)*np.exp(-T(.12)/.025),.18)
for i in range(16): t=T(.7); put(4.3+i*.09,np.sin(2*np.pi*rng.choice([1318,1568,1976,2349,2637])*t)*np.exp(-t/.16),.035)
e=np.zeros_like(y) # petite reverberation
for d,a in ((.061,.3),(.097,.24),(.151,.18),(.223,.12)): i=int(d*SR); e[i:]+=a*y[:-i]
y=y+e*.7; y[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR)); y=np.tanh(y*.95)*.92
w=wave.open('son.wav','wb'); w.setparams((1,2,SR,0,'NONE','')); w.writeframes((y*32767).astype('<i2').tobytes()); w.close(); print('son ok',np.abs(y).max())
