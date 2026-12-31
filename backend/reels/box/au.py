import numpy as np,soundfile as sf,librosa,json
from scipy.signal import butter,sosfilt
E=json.load(open('ev.json'));SR=48000;T=E['T'];n=int(T*SR);R=np.random.default_rng(3);tt=lambda d:np.arange(int(d*SR))/SR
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
a=librosa.load('v/a.wav',sr=SR)[0];b=librosa.load('v/b.wav',sr=SR)[0];rm=lambda x:x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.12
a,b=rm(a),rm(b)
for s,x,y,t in((b,4.22,5.1,.12),(a,1.94,3.08,1.5),(a,3.46,4.4,2.95),(a,4.84,5.62,5.05),(a,5.95,7.42,6.85),(a,7.68,8.66,8.95),(a,11.42,12.45,11.05),(a,12.62,13.78,12.35),(b,0.02,1.45,14.55),(b,1.55,2.36,16.3),(b,2.48,3.3,18.25),(b,3.44,4.225,19.6)):add(VO,fade(s[int(x*SR):int(y*SR)]),t)
# rattle: real knocks on wood, very short
K=librosa.load('/home/claude/snd/k/5-235644-A-30.wav',sr=SR)[0];on=librosa.onset.onset_detect(y=K,sr=SR,units='samples');k0=K[max(0,on[0]-300):on[0]+7000];k0=fade(k0/np.abs(k0).max(),.001,.05)
for s in E['shake']:
    for i,(d,g) in enumerate(((0,1),(.075,.6),(.15,.75),(.24,.4),(.33,.25))):add(FX,librosa.resample(k0,orig_sr=SR,target_sr=int(SR*(.62+.07*(i%3)))),s+d,g*.5,.2*(-1)**i)
L=E['lid'];add(FX,rise(.9,300,1000),L-.9,.10);add(FX,wh(.7,400,6000),L,.22);add(FX,thud(70,1.2,4),L+.05,.6)
for i in range(4):add(FX,thud(150-i*12,.3,16),L+.18+.36*.62+i*.037+.0,.35,.3*(-1)**i)
t=tt(2.6);add(FX,sum(np.sin(2*np.pi*q*t)*np.exp(-t*(1.6+i*.4)) for i,q in enumerate((523.25,783.99,1046.5,1318.5)))*np.minimum(1,t/.05),L+.45,.045)
for i in range(46):  # the lights go out
    u=(i/45)**1.0;x=f(nz(.02),1500,7500)*np.exp(-tt(.02)*300)+.5*thud(190,.02,60)[:int(.02*SR)];add(FX,x,E['off']+u*E['offd']+R.uniform(0,.05),.12+.05*R.uniform(),R.uniform(-.7,.7))
t=tt(1.7);add(FX,np.sin(2*np.pi*np.cumsum(130*np.exp(-t*1.3))/SR)*np.sin(np.pi*np.minimum(1,t/1.7))*.5,E['off'],.28)
add(FX,wh(2.2,150,1600),9.2,.16);t=tt(1.5);add(FX,np.sin(2*np.pi*987.8*t)*np.exp(-t*3)+.4*np.sin(2*np.pi*1975.5*t)*np.exp(-t*5),8.98,.05)
r=E['roof'];add(FX,rise(.6,300,900),r-.6,.10);add(FX,wh(.9,300,5000),r,.22);add(FX,thud(80,.8,6),r+.03,.5);add(FX,thud(105,.5,9),r+.46,.5,-.3);add(FX,thud(95,.5,9),r+.58,.5,.3)
for q in np.arange(r+.9,18.2,.115):
    if R.uniform()<.72:add(FX,f(nz(.014),1800,7000)*np.exp(-tt(.014)*350),q+R.uniform(0,.03),R.uniform(.04,.09),-.3)
for q in np.arange(0,T,1.0):  # the wall clock, louder in the room
    g=.055 if (q<4 or q>13.9) else .0
    if g:add(FX,f(nz(.02),2200,6500)*np.exp(-tt(.02)*380),q+.5*0,g*(1 if int(q)%2 else .7),.4)
add(FX,wh(1.9,200,2200),18.9,.10)
# music: a loop of the exact length of the film
S=json.load(open('mus.json')) if False else {'s':48.0};m=librosa.load('m/horror_Hidden Truth.mp3',sr=SR,mono=False,offset=S['s'],duration=T+1.5)[0].T
x=int(1.5*SR);w=np.linspace(0,1,x)[:,None];M=m[:n].copy();M[:x]=m[:x]*np.sqrt(w)+m[n:n+x]*np.sqrt(1-w);M/=np.sqrt((M**2).mean())
env=np.convolve(np.abs(VO[:,0]),np.ones(6000)/6000,'same');duck=1-.5*np.clip(env/.03,0,1);duck=np.convolve(np.r_[duck,duck],np.ones(4800)/4800,'same')[:n]
MU=M*.050*duck[:,None]
y=VO*1.0+FX*.62+MU
# master on three turns of the loop, keep the middle one, so the join is silent
import subprocess
y3=np.r_[y,y,y];y3=y3/np.abs(y3).max()*.9;sf.write('l3.wav',y3,SR);subprocess.run('ffmpeg -y -loglevel error -i l3.wav -af "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=2,loudnorm=I=-14:TP=-1.2:LRA=9" -ar 48000 l3m.wav',shell=True)
z=sf.read('l3m.wav')[0][n:2*n];sf.write('a.wav',z,SR);print('join',np.abs(z[0]-z[-1]).max(),len(z)/SR)
for i in range(0,T*2):print(round(20*np.log10(np.sqrt((z[i*24000:(i+1)*24000]**2).mean())+1e-9)),end=' ')
from faster_whisper import WhisperModel
q=librosa.resample(z.mean(1),orig_sr=SR,target_sr=16000).astype('float32');print('\n',[ (s.text,round(s.start,1)) for s in WhisperModel('small.en',compute_type='int8').transcribe(q)[0]])
