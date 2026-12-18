const menuButton=document.querySelector('.menu-toggle');const navigation=document.querySelector('.navigation');if(menuButton&&navigation){menuButton.addEventListener('click',()=>{const open=navigation.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation')});navigation.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{navigation.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Open navigation')}))}document.getElementById('year').textContent=new Date().getFullYear();

const projectData={
 flappy:{title:'Flappy Cat',category:'GAME · AVAILABLE ON GOOGLE PLAY',description:'A colourful arcade adventure. Fly through different worlds, avoid obstacles and collect a crew of playful cats.',galleryPositions:['0% 0%','33.3333% 0%'],captions:['Splash artwork','App icon artwork'],note:'These are the original splash and icon visuals. For actual gameplay, visit the live Google Play listing.',action:'https://play.google.com/store/apps/details?id=com.JarDu.flappycat'},
 nixie:{title:'Nixie Clock & Music',category:'APP · IN DEVELOPMENT',description:'A vintage-inspired digital clock paired with a carefully designed player for music stored on your device.',galleryPositions:['66.6667% 0%','100% 0%'],captions:['Nixie clock concept','Clock theme concepts'],note:'Concept visuals of the clock and its themes. The current music direction is local-file playback only; streaming services are not included.',action:null},
 iskra:{title:'Iskra',category:'MOTIVATION APP · IN DEVELOPMENT',description:'Myšlienka na každý deň. Daily motivation, thoughtful reflections and a little encouragement to keep moving forward.',galleryPositions:['0% 100%','33.3333% 100%'],captions:['App and widget concept','Main screen concept'],note:'These are UI concept visuals, not final production screenshots. The design may evolve during development.',action:null},
 yorkie:{title:'Yorkie Catch',category:'GAME · IN DEVELOPMENT',description:'A retro arcade game starring a Yorkshire terrier. Catch the falling bones and aim for a new high score.',galleryPositions:['66.6667% 100%','100% 100%'],captions:['Gameplay concept','LCD-style concept'],note:'These are early gameplay concepts for the single Yorkie Catch game, not final in-game screenshots.',action:null}
};

const dialog=document.getElementById('project-dialog');
const dialogImage=document.getElementById('dialog-image');
const galleryCaption=document.getElementById('gallery-caption');
const galleryCounter=document.getElementById('gallery-counter');
const galleryPrev=document.querySelector('.gallery-prev');
const galleryNext=document.querySelector('.gallery-next');
let activeProject=null;
let activeVisual=0;
function renderGallery(){
 if(!activeProject)return;
 const count=activeProject.galleryPositions.length;
 dialogImage.style.backgroundPosition=activeProject.galleryPositions[activeVisual];
 dialogImage.setAttribute('aria-label',activeProject.title+' — '+activeProject.captions[activeVisual]);
 galleryCaption.textContent=activeProject.captions[activeVisual];
 galleryCounter.textContent=String(activeVisual+1).padStart(2,'0')+' / '+String(count).padStart(2,'0');
 galleryPrev.hidden=count<2;
 galleryNext.hidden=count<2;
}
function moveGallery(direction){
 if(!activeProject)return;
 const count=activeProject.galleryPositions.length;
 activeVisual=(activeVisual+direction+count)%count;
 renderGallery();
}
document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>{
 activeProject=projectData[button.dataset.project];
 if(!activeProject)return;
 activeVisual=0;
 document.getElementById('dialog-category').textContent=activeProject.category;
 document.getElementById('dialog-title').textContent=activeProject.title;
 document.getElementById('dialog-description').textContent=activeProject.description;
 document.getElementById('dialog-note').textContent=activeProject.note;
 const action=document.getElementById('dialog-action');
 if(activeProject.action){action.href=activeProject.action;action.hidden=false}
 else{action.hidden=true;action.removeAttribute('href')}
 renderGallery();
 dialog.showModal();
}));
galleryPrev.addEventListener('click',()=>moveGallery(-1));
galleryNext.addEventListener('click',()=>moveGallery(1));
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
document.addEventListener('keydown',event=>{
 if(!dialog.open)return;
 if(event.key==='ArrowLeft')moveGallery(-1);
 if(event.key==='ArrowRight')moveGallery(1);
});
