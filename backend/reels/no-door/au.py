import numpy as np,soundfile as sf,librosa,json
from scipy.signal import butter,sosfilt
E=json.load(open('ev.json'));SR=48000;T=E['T'];n=int(round(T*SR));R=np.random.default_rng(3);tt=lambda d:np.arange(int(d*SR))/SR
def bus():return np.zeros((n,2))
def add(B,x,t,g=1,p=0):
    x=np.asarray(x);i=(int(t*SR)+np.arange(len(x)))%n   # tails wrap round the loop
    np.add.at(B[:,0],i,x*g*min(1,1-p));np.add.at(B[:,1],i,x*g*min(1,1+p))
def f(x,lo=None,hi=None):
    if lo:x=sosfilt(butter(2,lo,'hp',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(2,hi,'lp',fs=SR,output='sos'),x)
    return x
def fade(x,i=.008,o=.03):x=x.copy();a,b=int(i*SR),int(o*SR);x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b);return x
nz=lambda d:R.normal(size=int(d*SR))
def thud(fr,d,k):t=tt(d);return np.sin(2*np.pi*(fr*t+fr*.03*(1-np.exp(-t*30))))*np.exp(-t*k)+f(nz(d),400,3500)*np.exp(-t*80)*.4
def wh(d,lo=300,hi=4500):t=tt(d);return f(nz(d),lo,hi)*np.sin(np.pi*t/d)**2
def rise(d,lo,hi):t=tt(d);return sum(f(nz(d),lo*(1+i),hi*(1+i))*np.clip(1-np.abs(t/d*4-i-1)/1.2,0,1) for i in range(5))*(t/d)**1.7
VO,FX,MU=bus(),bus(),bus()
rm=lambda x:x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.12
for k,o,x in(('a',-.65,.7),('b',10.3,0),('c',16.7,0),('d',21.6,.66)):
    s=rm(librosa.load(f'v/{k}.wav',sr=SR)[0]);add(VO,fade(s[int(x*SR):]),o+x)
def rub(t0,t1,g):  # stone/clay sliding
    d=t1-t0;u=tt(d);add(FX,f(nz(d),120,1400)*(.6+.4*np.sin(2*np.pi*11*u))*np.sin(np.pi*u/d)**.7,t0,g)
add(FX,wh(3.0,250,2200),2.1,.14)
pop=lambda t,fr=95,g=.5,p=0:(add(FX,thud(fr,.35,13),t,g,p),add(FX,f(nz(.25),300,2500)*np.exp(-tt(.25)*16),t,g*.28,p))
pop(E['n1']+.2,90,.6,.3);pop(E['n2']+.2,82,.6,-.3)
for i in range(26):pop(E['n3']+.15+i*.038,70+R.uniform(0,45),.20,R.uniform(-.7,.7))
add(FX,wh(1.4,200,3000),E['n3'],.16)
P,D=E['path'],E['down']
for i in range(9):add(FX,thud(150+10*(i%2),.1,40),P+(i+1)*(D-P-.15)/9,.42,-.4+i*.08)
for i in range(6):add(FX,f(nz(.05),500,3500)*np.exp(-tt(.05)*90)+.6*thud(260,.05,60),D+.08+i*.15,.30)
add(FX,wh(.9,250,3500),E['crowd']-.1,.16)
for i in range(40):add(FX,thud(300+R.uniform(0,250),.05,70),E['crowd']+R.uniform(0,2.6),.07,R.uniform(-.8,.8))
# a soft murmur of people, filtered noise only
u=tt(3.6);add(FX,f(nz(3.6),250,900)*(.5+.5*np.abs(np.sin(u*9)*np.sin(u*5.3)))*np.sin(np.pi*u/3.6),E['crowd']+.2,.05)
add(FX,rise(.45,400,2500),E['photo']-.45,.30);add(FX,thud(58,.9,5),E['photo'],.75)
for q in (0,.085):add(FX,f(nz(.05),1500,9000)*np.exp(-tt(.05)*110),E['photo']+q,.5)
add(FX,wh(.5,200,2500),E['photo2']-.3,.2);add(FX,thud(41,2.2,2.2),E['ink'],.9);add(FX,wh(.6,120,900),E['ink']-.35,.3)
add(FX,wh(.7,200,2000),E['sink'],.12);rub(E['open'],E['open']+.9,.10);pop(E['open']+.62,75,.5,-.3);pop(E['open']+.78,80,.5,.3)
fire=f(nz(8.4),300,3000)*.05;
for _ in range(90):
    q=int(R.uniform(0,8.2)*SR);fire[q:q+400]+=R.normal(size=400)*np.exp(-np.arange(400)/60)*R.uniform(.1,.5)
add(FX,fade(fire,.5,.6),E['open']+.4,.16)
for i in range(6):add(FX,f(nz(.05),500,3500)*np.exp(-tt(.05)*90)+.6*thud(260,.05,60),E['open']+.5+i*.16,.22)
u=tt(1.8);add(FX,sum(np.sin(2*np.pi*q*u)*np.exp(-u*(1.8+i*.4)) for i,q in enumerate((659.3,987.8,1318.5,1975.5)))*np.minimum(1,u/.06),E['ray'],.05)
add(FX,wh(2.2,180,900),E['smoke'],.22)
rub(E['dig'],E['dig']+1.0,.24);add(FX,thud(48,1.6,3.2),E['dig']+.05,.75);u=tt(2.4);add(FX,(np.sin(2*np.pi*73.4*u)+.6*np.sin(2*np.pi*77.8*u))*np.sin(np.pi*u/2.4),E['dig']+.3,.16)
rub(E['close']-.45,E['close']+.3,.18);pop(E['close']+.45,80,.55,-.2);pop(E['close']+.55,75,.55,.2);pop(E['close']+.72,62,.7)
m=librosa.load('m/scoring_Desert Fox Underscore.mp3',sr=SR,mono=False,offset=46,duration=T+1.5)[0].T
x=int(1.5*SR);w=np.linspace(0,1,x)[:,None];M=m[:n].copy();M[:x]=m[:x]*np.sqrt(w)+m[n:n+x]*np.sqrt(1-w);M/=np.sqrt((M**2).mean())
env=np.convolve(np.abs(VO[:,0]),np.ones(6000)/6000,'same');duck=1-.5*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(4800)/4800,'same')
quiet=np.interp(np.arange(n)/SR,[0,E['ink']-.1,E['ink']+.1,E['dig']-.2,E['dig']+.2,E['close']-.3,E['close']+.5,T],[1,1,.55,.55,.35,.35,1,1])
y=VO+FX*.62+M*.052*(duck*quiet)[:,None]
# master on three turns of the loop, keep the middle one, so the join is silent
import subprocess
y3=np.r_[y,y,y];y3=y3/np.abs(y3).max()*.9;sf.write('l3.wav',y3,SR);subprocess.run('ffmpeg -y -loglevel error -i l3.wav -af "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=2,loudnorm=I=-14:TP=-1.2:LRA=9" -ar 48000 l3m.wav',shell=True)
q3=sf.read('l3m.wav')[0];z=q3[n:2*n].copy();k=480;w=np.linspace(0,1,k)[:,None];z[:k]=q3[2*n:2*n+k]*(1-w)+z[:k]*w;sf.write('a.wav',z,SR);print('join',np.abs(z[0]-z[-1]).max(),len(z)/SR)
for i in range(0,int(T*2)):print(round(20*np.log10(np.sqrt((z[i*24000:(i+1)*24000]**2).mean())+1e-9)),end=' ')
from faster_whisper import WhisperModel
q=librosa.resample(z.mean(1),orig_sr=SR,target_sr=16000).astype('float32');print('\n',[ (s.text,round(s.start,1)) for s in WhisperModel('small.en',compute_type='int8').transcribe(q)[0]])
