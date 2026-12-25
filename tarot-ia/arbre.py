"""Arbres de decision qui imitent le reseau (approximation) : encheres, ecart, entame, suite du pli. Demande scikit-learn."""
import sys
from moteur import *
from sklearn.tree import DecisionTreeClassifier, export_text
p = lire(sys.argv[1]); w = plat(p)
print('params: total',w.size,'| entrees',sum(p[k].size for k in p if k.startswith(('t.ec','t.eg'))),'| blocs',sum(p[k].size for k in p if 'blocs' in k)//3,'x3 | sorties+normes',sum(p[k].size for k in p if k.startswith(('t.nc','t.ng','sc','sg'))))
def plan(x,b): return np.concatenate([x[:,k*248+b*14:k*248+b*14+14] for k in range(4)]+[x[:,992+b*22:992+b*22+22]],1).astype(int)
def arbre(nom,F,y,noms,cl,prof=3,feuilles=8):
    n=len(y); c=int(n*.7); t=DecisionTreeClassifier(max_depth=prof,max_leaf_nodes=feuilles,min_samples_leaf=max(30,n//400),random_state=0).fit(F[:c],y[:c])
    maj=np.bincount(y[:c]).argmax(); print(f"\n=== {nom} : {n} decisions, fidelite {t.score(F[c:],y[c:]):.1%} (toujours la reponse la plus frequente : {(y[c:]==maj).mean():.1%})")
    print('repartition',{cl[i]:f"{(y==i).mean():.1%}" for i in np.unique(y)}); print(export_text(t,feature_names=noms,class_names=[cl[i] for i in t.classes_],decimals=1,show_weights=False))
    tr=t.tree_; f=t.apply(F); 
    for l in np.unique(f): yy=y[f==l]; print('   feuille',l,len(yy),{cl[i]:f"{(yy==i).mean():.0%}" for i in np.unique(yy) if (yy==i).mean()>.03})
# 1. encheres
N=12000; X,a,pl,_,_,_=encheres(w,np.zeros((N,4,3),np.float32),1,8_100_001,1,temp=0,T=1); x=np.unpackbits(X,axis=1)[:,:1705]; h=plan(x,0); at=h[:,56:]; s=h[:,:56].reshape(-1,4,14)
P=np.array([1]*10+[3,5,7,9]); lg=s.sum(2)
F=np.c_[at.sum(1),at[:,[0,20,21]].sum(1),at[:,14:21].sum(1),s[:,:,13].sum(1),s[:,:,12].sum(1),(s[:,:,13]&s[:,:,12]).sum(1),lg.max(1),(lg<=1).sum(1),(s*P).sum((1,2))/2,pl,at[:,0],at[:,20],at[:,21]]
nomsE=['nb_atouts','nb_bouts','atouts_15_a_21','nb_rois','nb_dames','mariages','plus_longue','coupes_ou_singletons','points_couleurs','enchere_deja_faite','petit','le_21','excuse']
y=np.where(a==0,0,np.where(a<=2,1,2)); arbre('ENCHERES',F,y,nomsE,['passe','garde','sans/contre'],4,9)
for n in range(2,13):
    m=(F[:,0]==n)&(pl==0); print(n,'atouts:',m.sum(),'prend',f"{(a[m]>0).mean():.0%}",' par bouts 0/1/2/3:',[f"{(a[m&(F[:,1]==b)]>0).mean():.0%}" if (m&(F[:,1]==b)).sum()>15 else '-' for b in range(4)])
# 2. ecart et cartes
X,C,a,_,camp,g,mq,_=generer(w,w,2500,8_200_001,temp=0,T=1); x=np.unpackbits(X,axis=1)[:,:1705]; a=a.astype(int); ph=x[:,992+552]==1
ex=x[ph]; ae=a[ph]; h=plan(ex,0); leg=plan(ex,15); s=h[:,:56].reshape(-1,4,14); L=s.sum(2); c=ae//14; r=ae%14; ok=ae<56; q=np.arange(len(ae))
roi=s[:,:,13]; print('\n=== ECART',len(ae),'cartes ecartees ; rang :',{n:f"{((r==i)&ok).mean():.0%}" for i,n in ((12,'dame'),(11,'cavalier'),(10,'valet'))},'petites',f"{((r<10)&ok).mean():.0%}")
sr=np.where(roi==1,99,L); print('carte prise dans la couleur sans roi la plus courte',f"{(L[q,c]==np.where((L>0)&(roi==0),L,99).min(1)).mean():.0%}",'| dans une couleur avec roi',f"{(roi[q,c]==1).mean():.0%}")
jx=x[~ph]; aj=a[~ph]; cj=camp[~ph]; h=plan(jx,0); leg=plan(jx,15); inc=plan(jx,10); pli=sum(plan(jx,b) for b in (5,6,7)); VAL=np.array(([1]*10+[3,5,7,9])*4+[9]+[1]*19+[9,9])
npl=pli.sum(1); tr=jx[:,992+607:992+625].argmax(1); s=h[:,:56].reshape(-1,4,14); I=inc[:,:56].reshape(-1,4,14); rg=np.arange(14)
def maitre(H,In): hi=np.where(H.any(-1),13-H[...,::-1].argmax(-1),-1); hi2=np.where(In.any(-1),13-In[...,::-1].argmax(-1),-1); return (hi>hi2)
M=maitre(s,I); atm=np.where(h[:,56:77].any(1),20-h[:,56:77][:,::-1].argmax(1),-1)>np.where(inc[:,56:77].any(1),20-inc[:,56:77][:,::-1].argmax(1),-1)
# 2a entame
e=npl==0; cat=np.where(aj==77,3,np.where(aj>=56,0,np.where(aj%14==13,1,2))); cou=np.array(['atout','roi','autre carte','excuse'])
F=np.c_[cj==1,tr+1,h[:,56:77].sum(1),inc[:,56:77].sum(1),M.sum(1),s[:,:,13].sum(1),atm,(s.sum(2)==1).sum(1),h[:,56]]
arbre('ENTAME (premier a jouer)',F[e],cat[e],['je_suis_preneur','no_pli','mes_atouts','atouts_inconnus','couleurs_ou_je_suis_maitre','mes_rois','mon_atout_est_maitre','singletons','j_ai_le_petit'],list(cou),4,8)
for nom,m in (('preneur',cj==1),('defense',cj==-1)):
    print(nom,'entames :',{cou[i]:f"{(cat[e&m]==i).mean():.0%}" for i in range(4)})
# 2b suivre
f=npl>0; G=jx[:,992+598:992+603]; gagn=G.argmax(1); pren=jx[:,992+561:992+565].argmax(1); ami=((gagn==pren)==(pren==0)); 
pa=np.where(pli[:,56:77].any(1),20-pli[:,56:77][:,::-1].argmax(1),-1); dem=jx[:,[227,475,723,971]]; ds=np.where(dem.any(1),dem.argmax(1),4)
i=np.arange(len(aj)); ph_=np.where((ds<4)[:,None],pli[:,:56].reshape(-1,4,14)[i,np.minimum(ds,3)],0); hs=np.where(ph_.any(1),13-ph_[:,::-1].argmax(1),-1)
def bat(k): return np.where(k==77,False,np.where(k>=56,(k-56)>pa,(k//14==ds)&(pa<0)&((k%14)>hs)))
B=np.stack([bat(np.full(len(aj),k))&(leg[:,k]==1) for k in range(78)],1); peut=B.any(1); prend=B[i,aj]; doit=(B|(leg==0)).all(1)
vj=VAL[aj]; vmin=np.where(leg==1,VAL[None],99).min(1); vmax=np.where((leg==1)&(np.arange(78)[None]<56),VAL[None],0).max(1)
y=np.where(aj==77,3,np.where(prend,0,np.where((vj>=3),2,1))); cl=['prend le pli','donne une petite','donne des points','excuse']
fr=leg[i][:, :56].sum(1)>0; four=(ds<4)&(s[i,np.minimum(ds,3)].sum(1)>0); pts=(pli*VAL).sum(1)/2
F=np.c_[cj==1,npl+1,peut,ami,four,pts,(leg[:,:56]*(VAL[:56]>=3)).sum(1)>0,h[:,77],tr+1,M[i,np.minimum(ds,3)]&(ds<4)]
m=f&~doit; arbre('SUIVRE (coups avec un vrai choix)',F[m],y[m],['je_suis_preneur','ma_position_dans_le_pli','je_peux_prendre','mon_camp_gagne_le_pli','je_fournis_la_couleur','points_dans_le_pli','j_ai_une_figure_jouable','j_ai_l_excuse','no_pli','j_ai_la_carte_maitresse'],cl,4,9)
