/* ---------- 続 · reprendre ----------
   Le compte se rechargeait deja tout seul, mais on repartait quand meme
   de l'introduction : la fuite de Sekigahara, puis le titre, puis un clic
   — trois ecrans avant de retrouver une partie qu'on avait laissee a
   l'etape quatre-vingt.
   On ne rejoue plus ce qu'on a deja vu. Une partie neuve, elle, commence
   toujours par le commencement : c'est la seule facon d'en comprendre la
   premiere image.
   Rien d'autre n'est saute — le didacticiel reprend a son etape, et les
   cinematiques de region gardent leur propre memoire dans S.zones. */
if(SV_reprise&&S.introVue){
  INTRO.f=ACTE.titre;
  allerMonde(S.monde|0);
  /* TR.actif garde la distance a laquelle la transition a commence. Si
     ROUTE.d repart de zero sans le desarmer, l'ecart ne repasse jamais
     au-dessus de TR.len : majRegion() sort alors sur son premier test, a
     chaque image, et plus aucune region ne change. allerMonde() et
     finSuccession() le desarment deja ; les chargements l'oubliaient. */
  TR.actif=0;
  E=null;ROUTE.d=0;ROUTE.arret=false;DROP.length=0;FRAG.length=0;
  if(!S.etpN)ouvrirEtape(S.voie||1);
  S.station=iHalte();HALTE.actif=0;
  allerA("route");
  note("Tu reprends la route — étape "+S.voie+".")
}else{
  0
}
majEcrans();
pondre();maj();
