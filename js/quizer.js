let sec_per_turn = 30;

let sec = 0;
let song_count = 0;
let poster_count = 1;
let answers;
let correct = 0;
let score = 0;
let f_packages = 1;
let m_packages = 1;
let gr_packages = 1;
let hardcore_level = 1;
let options;
let skill = '';
let rate = '';
let lang = '';
let year = '';
let genre = '';
let artist_type = '';
let audioPath = 'audio/ru/';
let imgPath = 'img/';
let finalMessage = '';
let modeToggle;
let setMedia;
let rightAnswer;
let toggleFlag = false;
let withoutAnswers = false;
let isSingle = true;
let audio;
let start_count_down = false;
let rating = [];
let songs_backup;
let overall;

function mirror(txt, speed = 20, color){
$('#mirror_txt').replaceWith( '<marquee id="mirror_txt" class="font text-center align-middle ' + color + '" direction="up" scrolldelay="1" scrollamount="' + speed + '" behavior="slide"><font id="road_text">' + txt + '</font></marquee>' );
}

function mirror_eval(txt, speed = 20, color){
$('#eval_txt').replaceWith( '<marquee id="eval_txt" class="font text-center align-middle ' + color + '" direction="up" scrolldelay="1" scrollamount="' + speed + '" behavior="slide"><font id="road_text">' + txt + '</font></marquee>' );
}

function choose(num){
	$('#pause').show();
	let answer = '';
	if(num){
		answer = options[num-1];
	} else {
		answer = $('#answer_input').val();
	}
	start_count_down = false;
	if(audio && audio.paused){
		audio.play();
	}
	modeToggle();
	let group = songs[song_count].group;
	let song = songs[song_count].song;
	let song_year = songs[song_count].year;
	if(!song_year) {
		song_year = '';
	} else {
		song_year = ' (' + song_year + ')';
	}
	if(answer.toUpperCase() == songs[song_count].group.toUpperCase()){
		mirror_eval(rightAnswer(song_year), 20, "green");
		$("#option_" + num).addClass("green");
		correct++;
		if (!~rate.indexOf('+ ' + group)){
			$('#rate').html(rate = '<br/>+ ' + group + rate);
		}
		$('#score').html(++score);
	} else {
		mirror_eval(rightAnswer(song_year), 20, "red");
		$("#option_" + num).addClass("red");
		$('#skill').html(skill = '<br/>- ' + group + '<br/>"' + song + '"' + song_year + skill);
	}
		toggleGameButton();
		next();
}

function rightAnswer_EN(){
	return songs[song_count].song;
}

function rightAnswer_RU(year){
	return songs[song_count].group + ' "' + songs[song_count].song + '"' + year;
}

function next(){
	if(song_count==songs.length-1){
		$('#song_count').html(song_count+1);
		$('#song').css("visibility", "hidden");
		$('#mirror').show();
		let overall = songs.length
		let percent = calculatePercent(correct,overall);
		let msg = 'Верно: ' + percent + '%('
		+ correct + '/' + overall + ').';
		let color = 'red';
		if(percent>=65){
			color = 'green';
			msg+=finalMessage; 
		} else{
			msg+=' Послушайте ещё песенок и попробуйте снова.'
		}
		mirror(msg, 20, color);
		emptyOptions();
		song_count=0;
		shuffle(songs);
	} else {
		$('#song_count').html(++song_count);
		toggleLearn();
	}
}

function calculatePercent(correct,overall){
	let num = correct/overall*100;
	return parseFloat(num).toFixed(0);
}

function toggle(){
	if($('#learn').is('[disabled]')){
		$('#learn').prop('disabled', false);
		$('.game_button').prop('disabled', true);
	} else {
		$('#learn').prop('disabled', true);
		$('.game_button').prop('disabled', false);
	}
}

function toggleLearn(){
	if($('#learn').is('[disabled]')){
		$('#learn').prop('disabled', false);
	} else {
		$('#learn').prop('disabled', true);
	}
}

function toggleGameButton(){
	if($('.game_button').is('[disabled]')){
		$('.game_button').prop('disabled', false);
	} else {
		$('.game_button').prop('disabled', true);
	}
}

let lang_letter;

function learn(){
	hide_navi_icons();
	if(withoutAnswers){
		$('.without_answers').show();
	} else {
		$('.answer').show();
	}
	$('#pause').hide();
	$('#back').hide();
	$('#package_content').hide();
	$('#answer_input').val('');
	decolorOptions();
	modeToggle();
	toggleLearn();
	toggleGameButton();
	randomAnswers();
	setMedia();
	count_down(sec_per_turn);
	$('#mirror').hide();
}

async function sec_15(){
	if(audio.paused){
		audio.play();
		count_down(15);
	} else {
		audio.currentTime += 15;
		if(time_left < 15){
			time_left = 15;
		}
	}
}

function song_pause() {
	if(audio.paused){
		audio.play();
	} else {
		audio.pause();
	}
}

let time_left = 0;
async function count_down(end){
	start_count_down = true;
	time_left = end;
	while(start_count_down && time_left-- > 0){
		await sleep(1000);
		if(isSingle){	
			$('#sec').html(new Intl.NumberFormat().format(sec+=1));
		} else if(isP1Turn) {
			$('#p1_sec').html(new Intl.NumberFormat().format(p1_sec+=1));
		} else {
			$('#p2_sec').html(new Intl.NumberFormat().format(p2_sec+=1));
		}
	}
	if(start_count_down){
		audio.pause();
	}
}

let time_min = 0;
async function count_time(){
	while(true){
		await sleep(60000);
		$('#min').html(++time_min);
	}
}

function time_toggle() {
	$('#sec_h2').toggle();
	$('#min_h2').toggle();
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function decolorOptions(){
	for(let i = 1; i <= 4; i++){
		$("#option_" + i).removeClass("red");
		$("#option_" + i).removeClass("green");
	}
}

function setAudio(){
	if(audio){
		audio.pause();
	}
	if(!songs[song_count].audioPath){
		audio = new Audio(audioPath + songs[song_count].id + '.mp3');
	} else {
		audio = new Audio(songs[song_count].audioPath + '.mp3');
	}
	audio.play();
}

function randomAnswers(){
	options = [];
	let current_answers = answers;
	current_answers = removeDuplicates(current_answers);
	let correctAnswer = songs[song_count].group;
	options.push(correctAnswer);
	removeItemOnce(current_answers,correctAnswer);
	if(current_answers.length > 4){
		removeItemOnce(answers,correctAnswer);
	} else {
		current_answers = removeItemOnce(removeDuplicates(songs.map(item=>item.group)),correctAnswer);
	}
	shuffle(current_answers);
	options.push(current_answers[0]);
	options.push(current_answers[1]);
	options.push(current_answers[2]);
	shuffle(options);
	$('#option_1').html(options[0]);
	$('#option_2').html(options[1]);
	$('#option_3').html(options[2]);
	$('#option_4').html(options[3]);
}

function skipGroup(flag, group){
	group = group.replace("#", "'");
	if(!flag.checked){
		songs = jQuery.grep(songs, function(value) {
		  return value.group != group;
		});
		answers = songs.map(item=>item.group);
		$('#total').html(songs.length);
	} else {
		$('.group_item').prop('checked', true);
		songs = songs_backup;
		answers = songs.map(item=>item.group);
		$('#total').html(songs.length);
	}
}

function emptyOptions(){
	$('#option_1').html('');
	$('#option_2').html('');
	$('#option_3').html('');
	$('#option_4').html('');
}

function removeItemOnce(arr, value) {
  var index = arr.indexOf(value);
  if (index > -1) {
    arr.splice(index, 1);
  }
  return arr;
}

function removeDuplicates(arr) {
	var uniqueValues = [];
	$.each(arr, function(i, el){
		if($.inArray(el, uniqueValues) === -1) uniqueValues.push(el);
	});
	return uniqueValues;
}

function shuffle(array) {
  array.sort(() => Math.random() - 0.5);
}

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function play_pause() {
   var mediaVideo = $("#song").get(0);
   if (mediaVideo.paused) {
       mediaVideo.play();
   } else {
       mediaVideo.pause();
  }
}

function toggleArtist(){
	if(toggleFlag){
		$('#artist').attr("src",  songs[song_count].imgPath + ".jpg");
		$('#artist').toggle();
	} else {
		toggleFlag = true;
	}
}

function load(){
	$('#answer_input').keypress(function (e) {
	  if (e.which == 13) {
		choose();
		return false;
	  }
	});	
	setup();
}

// EN songs

const en_2000_f_icon = [
	'pop',
	'pop_2'
];

const EN_2000_F_PACK_1 = 1;
const EN_2000_F_PACK_2 = 2;
const EN_2000_F_PACK_3 = 3;
const EN_2000_F_PACK_4 = 4;

let en_2000_f = [
		{
			pack : EN_2000_F_PACK_1,
			group : 'Britney Spears',
			song : 'Womanizer',
			year : 2008,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Pink',
			song : 'So What',
			year : 2008,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Britney Spears',
			song : 'Ooops!... I did it again',
			year : 2000,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Christina Aguilera",
			song : 'Beautiful',
			year : 2002,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Taylor Swift",
			song : 'Love Story (2008)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Lady Gaga",
			song : "Just Dance (ft Colby ODonis)",
			year : 2008,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Katy Perry',
			song : "Teenage Dream",
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Katy Perry',
			song : "Firework",
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Katy Perry',
			song : "Waking Up In Vegas",
			year : 2009,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Taylor Swift",
			song : 'You Belong With Me (2009)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Gwen Stefani",
			song : "Hollaback Girl",
			year : 2005,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Gwen Stefani",
			song : "The sweet escape (ft Akon)",
			year : 2006,
			ignore : true
		},
		{
			group : "Inna",
			song : 'Hot',
			year : 2008,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Inna",
			song : 'Amazing',
			year : 2009,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Inna",
			song : 'Sun Is Up',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Pink',
			song : 'Get the Party Started',
			year : 2001,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Pink',
			song : 'Trouble',
			year : 2003,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Britney Spears',
			song : 'Gimme More',
			year : 2007,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Shakira",
			song : 'Objection (Tango)',
			year : 2002,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Shakira",
			song : 'La Tortura (ft Alejandro Sanz)',
			year : 2005,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Shakira",
			song : 'Waka Waka (This Time for Africa) (ft Freshlyground)',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Avril Lavigne",
			song : 'My Happy Ending',
			year : 2004,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Avril Lavigne",
			song : "Nobody's Home",
			year : 2004,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Avril Lavigne",
			song : 'Alice',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Jennifer Lopez",
			song : "Ain't It Funny (2001)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Jennifer Lopez",
			song : "Love Don't Cost a Thing (2000)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Jennifer Lopez",
			song : "Jenny from the Block",
			year : 2002,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Mary J. Blige",
			song : 'Family Affair (2001)',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "Vanessa Carlton",
			song : 'A Thousand Miles (2002)'
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "Leona Lewis",
			song : "Bleeding Love (2007)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Amy Winehouse",
			song : "Back to Black (2006)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Despina Vandi",
			song : "Come Along Now (2004)",
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "Kelis",
			song : "Milkshake (2003)"
		},
		{
			pack : EN_2000_F_PACK_2,
			group : "Kelis",
			song : "Trick Me",
			year : 2004,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "MIA",
			song : "Paper Planes (2008)"
		},
		{
			pack : EN_2000_F_PACK_3,
			group : "Ida Corr",
			song : "Let Me Think About It (ft Fedde Le Grand)",
			year : 2007,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_4,
			group : 'Duffy',
			song : "Mercy (2008)"
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'Celine Dion',
			song : "A New Day Has Come",
			year : 2002,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'Madonna',
			song : "Music",
			year : 2000,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'Madonna',
			song : "Hung Up",
			year : 2005,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'Madonna',
			song : "4 minutes (ft Justin Timberlake & Timbaland)",
			year : 2008,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Kelly Clarkson',
			song : "Because of You (2005)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Kelly Clarkson',
			song : "A Moment Like This (2002)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Kelly Clarkson',
			song : "My Life Would Suck Without You (2009)"
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'Geri Halliwell',
			song : "Calling (2001)",
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'Kesha',
			song : 'Tick Tock',
			year : 2009,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Dido',
			song : 'Thank You (2000)',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Dido',
			song : 'White Flag (2003)',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'Kylie Minogue',
			song : 'Spinning Around',
			year : 2000,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'Kylie Minogue',
			song : "Can't Get You Out of My Head",
			year : 2001,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Mariah Carey',
			song : 'We Belong Together (2005)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Mariah Carey',
			song : 'Touch My Body (2008)'
		},
		{
			pack : EN_2000_F_PACK_4,
			group : 'Ashanti',
			song : 'Foolish (2002)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'LeAnn Rimes',
			song : "Can't Fight The Moonlight (2000)"
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'Amy McDonald',
			song : 'This Is The Life',
			year : 2007,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_4,
			group : 'Myriam Faris',
			song : 'Chamarni (Enta bel hayat) (2003)'
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'September',
			song : 'Cry For You (2006)',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_2,
			group : 'Enya',
			song : 'And Winter Came',
			year : 2008,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_4,
			group : 'Oceana',
			song : 'Cry cry (2009)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Alicia Keys',
			song : "If I Ain't Got You (2003)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Nelly Furtado",
			song : 'Say It Right (2006)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Beyonce",
			song : "Baby Boy (ft Sean Paul) (2003)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Beyonce",
			song : "Halo (2009)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Beyonce",
			song : "If I Were a Boy (2008)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Rihanna",
			song : "Don't Stop The Music (2007)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Rihanna",
			song : 'Disturbia (2008)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Rihanna",
			song : 'Unfaithful (2006)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Alicia Keys',
			song : "Falling (2001)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Alicia Keys',
			song : "No One (2007)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Fergie",
			song : 'Big Girls Don`t Cry (2007)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Fergie",
			song : 'London Bridge (2006)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Fergie",
			song : 'Clumsy (2007)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Nelly Furtado",
			song : 'Promiscuous (ft Timbaland) (2006)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Miley Cyrus",
			song : '7 Things (2008)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Miley Cyrus",
			song : 'The Climb (2009)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Miley Cyrus",
			song : 'Party In The U.S.A. (2009)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Ciara",
			song : 'Goodies (2004)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Ciara",
			song : 'One, Two Step (2004)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Missy Elliott",
			song : 'Work It (2002)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Missy Elliott",
			song : 'Get Ur Freak On (2001)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Missy Elliott",
			song : 'Gossip Folks (2002)'
		},
		{
			pack : EN_2000_F_PACK_2,
			group : "Sia",
			song : 'Clap Your Hands',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_2,
			group : "Sia",
			song : 'The Girl You Lost To Cocaine',
			year : 2008,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_2,
			group : "Sia",
			song : "Soon We’ll Be Found",
			year : 2008,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Nelly Furtado",
			song : 'Forca (2003)'
		},
		{
			pack : EN_2000_F_PACK_2,
			group : "Titiyo",
			song : 'Come Along (2001)',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Natasha Bedingfield",
			song : 'These Words (2004)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Natasha Bedingfield",
			song : 'Single (2004)',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Natasha Bedingfield",
			song : 'Unwritten (2004)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Lady Gaga",
			song : "Boys Boys Boys (2007)"
		},
		{
			pack : EN_2000_F_PACK_2,
			group : "Despina Vandi",
			song : "Opa Opa (2004)",
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Christina Aguilera",
			song : 'Candyman',
			year : 2007,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Christina Aguilera",
			song : 'Fighter',
			year : 2003,
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_2,
			group : "Selena Gomez",
			song : "Who Says",
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Lady Gaga",
			song : "Alejandro",
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Emma Bunton",
			song : "What Took You So Long (2001)"
		},
		{
			pack : EN_2000_F_PACK_2,
			group : "Kelis",
			song : "Bossy (ft Too Short) (2006)",
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Lily Allen",
			song : "Smile (2006)"
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "Aaliyah",
			song : "Try Again (2000)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Ciara",
			song : "Love Sex Magic (ft Justin Timberlake) (2009)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Ashlee Simpson",
			song : "Pieces of Me (2004)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Ashlee Simpson",
			song : "Boyfriend (2005)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Ashlee Simpson",
			song : "L.O.V.E. (2005)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Jessica Simpson",
			song : "I Think I'm in Love with You (2000)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Jessica Simpson",
			song : "A Public Affair (2006)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Jessica Simpson",
			song : "These Boots Are Made for Walkin' (2005)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "JoJo",
			song : "Leave (Get Out) (2004)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "JoJo",
			song : "Baby It's You (ft Bow Wow) (2004)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "JoJo",
			song : "Too Little Too Late (2006)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Jamelia",
			song : "Superstar (2003)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Jamelia",
			song : "Thank You (2004)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Jamelia",
			song : "Beware of the Dog (2006)"
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "Lââm",
			song : "Petite sœur (2005)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : 'Pink',
			song : 'U + Ur Hand (2006)',
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Jennifer Lopez",
			song : "Qué Hiciste (2007)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Taylor Swift",
			song : 'Picture To Burn (2006)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Natasha Bedingfield",
			song : 'Pocketful of Sunshine (2008)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Lily Allen",
			song : "Fuck You (2009)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Lily Allen",
			song : "Not Fair (2009)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Lykke Li",
			song : "I'm Good, I'm Gone (2008)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Lykke Li",
			song : "Possibility (2009)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Lady Gaga",
			song : "Paparazzi (2009)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Lady Gaga",
			song : "LoveGame (2009)"
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Amy Winehouse",
			song : "I Heard Love Is Blind (2003)",
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Amy Winehouse",
			song : "Wake Up Alone (2006)",
			ignore : true
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Amy Winehouse",
			song : "You Know I'm No Good (2006)"
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "Lil Mama",
			song : 'Lip Gloss (2007)'
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "Lil' Kim",
			song : 'The Jump Off (2003)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Christina Aguilera",
			song : 'Hurt (2006)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Christina Aguilera",
			song : 'By Your Side (2001)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Christina Aguilera",
			song : 'El Beso del Final (2000)'
		},
		{
			pack : EN_2000_F_PACK_1,
			group : "Amy Winehouse",
			song : "Rehab (2006)"
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "Anggun",
			song : 'Saviour (2005)'
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "Paris Hilton",
			song : 'Stars Are Blind (2006)'
		},
		{
			pack : EN_2000_F_PACK_4,
			group : "Kelly Osbourne",
			song : 'One Word (2005)'
		}
];

let en_2000_f_1 =	en_2000_f.filter(item => item.pack == 1);
let en_2000_f_2 =	en_2000_f.filter(item => item.pack == 2);
let en_2000_f_3 =	en_2000_f.filter(item => item.pack == 3);
let en_2000_f_4 =	en_2000_f.filter(item => item.pack == 4);

let music = [
	{
		arr: en_2000_f,
		lang: 'en',
		year: '2000',
		type: 'f',
		packs: [
				{
					arr: en_2000_f_1,
					name: 'EN 2000s Female: Pop'
				},
				{
					arr: en_2000_f_4,
					name: 'EN 2000s Female: One Hit Wonders'
				}
			]
	}
]

let songs_to_map;
let mapping_result;
function map_songs(){
	back = back_to_current_pack;
	$('.package').hide();
	$('#mirror').hide();
	$('#map').hide();
	$('#package_content').hide();
	$('#sec_15_hist').show();
	$('#mapping_content').show();
	toggleLearn();
	for(var j=0; j < music.length; j++){
		music[j].arr = generateSongIdsWithPrefix(music[j].arr, music[j].lang, 
												music[j].year, music[j].type);
	}
	showMapping(0, "en_2000_gr", "gr");
}

function select_mapping_button(suffix, type){
	$('.gr').attr('src', 'img/chart/gr.png');
	$('.m').attr('src', 'img/chart/m.png');
	$('.f').attr('src', 'img/chart/f.png');
	let selected = 'img/chart/' + type + '_selected.png';
	$('#btn_' + suffix).attr('src', selected);
}

function showMapping(index, suffix, type){
	select_mapping_button(suffix, type);
	mapping_result = '';
	let h1_start = `<h1>`;
	let h1_end = `</h1>`;
	let br = `<br/>`;
	let hr = `<hr/>`;
	for(var j=0; j < music[index].packs.length; j++){
		mapping_result += h1_start + music[index].packs[j].name + h1_end;
		mapping_result += map_songs_format(music[index].packs[j].arr);
		mapping_result += br + hr;
	}
	$('#mapping_content').html(mapping_result);
}

function generateSongIdsWithPrefix(arr, lang, year, type){
	let prefix = lang + '_' + year + '_' + type + '_';
	let audioPath = 'audio/' + lang + '/' + year + '/' + type + '/';
	let imgPath = 'img/' + lang + '/' + year + '/' + type + '/';
	let id;
	for(var i=1; i <= arr.length; i++){
		id = 'Song (' + i + ')';
		arr[i-1].id = prefix + id;
		arr[i-1].audioPath = audioPath + id;
		arr[i-1].imgPath = imgPath + arr[i-1].group;
	}
	return arr;
}

function generateSongIdsByPaths(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
		arr[i-1].audioPath = audioPath + 'Song (' + i + ')';
		arr[i-1].imgPath = imgPath + arr[i-1].song;
	}
	return arr;
}

function generateSongIdsImgGroup(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
		arr[i-1].audioPath = audioPath + 'Song (' + i + ')';
		arr[i-1].imgPath = imgPath + arr[i-1].group;
	}
	return arr;
}

function generatePathsBySongName(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].audioPath = audioPath + arr[i-1].group;
		arr[i-1].imgPath = imgPath + arr[i-1].song;
	}
	return arr;
}

function map_songs_format(arr){
	arr = arr.filter(song => !song.ignore);
	let h2_start = `<h2 style='margin-bottom: -20px;'>`;
	let h2_end = `</h2>`;
	let h3_start = `<h3 style='font-family: serif; margin-left: 30px;' >`;
	let h3_end = `</h3>`;
	let div_start = `<div>`;
	let div_end = `</div>`;
	let br = `<br/>`;
	//let img_start = `<img width="300" height="300" src="`;
	let img_end = `.jpg" />`;
	let img_play_start = `<img class='pointer onhover' width="30" height="30" src="img/navi/play.png" onclick="playSong('`;
	let img_play_middle = `')" id='`;
	let img_play_end = `'" />`;
	let space = '&nbsp;';
	songs_to_map = arr.sort((a,b) => (a.group > b.group) ? 1 : ((b.group > a.group) ? -1 : 0));
	let curr_group = songs_to_map[0].group;
	//let result = img_start + songs_to_map[0].imgPath + img_end + br
	let result = h2_start + curr_group + ':' + h2_end + h3_start;
	let id;
	for(let i = 0; i < songs_to_map.length; i++){
		id = songs_to_map[i].id.replace(' ', '_').replace('(', '').replace(')', '');
		if(curr_group != songs_to_map[i].group){
			curr_group = songs_to_map[i].group;
			result += h3_end + h2_start + songs_to_map[i].group + ':' + h2_end 
			+ h3_start + songs_to_map[i].song + space
			+ img_play_start + songs_to_map[i].audioPath + "', '" + id
			+ img_play_middle + id + img_play_end + div_end;
		} else {
			result += div_start + songs_to_map[i].song + space
			+ img_play_start + songs_to_map[i].audioPath + "', '" + id 
			+ img_play_middle + id + img_play_end
			+ div_end;
		}
	}
	result += h3_end;
	return result;
}

let last_song_id;
let is_playing = false;
function playSong(audioPath, id){
	if(id == last_song_id){
		if(is_playing){
			audio.pause();
			$('#' + id).attr('src', 'img/navi/play.png');
			is_playing = false;
		} else {
			audio.play();
			$('#' + id).attr('src', 'img/navi/pause.png');
			is_playing = true;
		}
	} else {
		if(audio){
			audio.pause();
		}
		$('#' + last_song_id).attr('src', 'img/navi/play.png');
		last_song_id = id;
		is_playing = true;
		$('#' + id).attr('src', 'img/navi/pause.png');
		audio = new Audio(audioPath + '.mp3');
		audio.play();
	}
}

function getGroupNamesSorted(){
	let group_names = removeDuplicates(songs.map(item=>item.group)).sort();
	return group_names;
}

function showGroupNames(){
	songs_backup = songs;
	let group_names = getGroupNamesSorted();
	
	let tag_1 = `<h3><label class='checkbox-google'><input class='group_item' checked id='group_`;
	let tag_2 = `' type='checkbox' onchange='skipGroup(this,"`;
	let tag_3 = `");'><span class='checkbox-google-switch'></span></label> `;
	let tag_4 =	`</h3>`;
	let result = '';
	for(let i = 0; i < group_names.length; i++){
		result += tag_1 + i + tag_2 + group_names[i].replace("'", "#") + tag_3 + group_names[i] + tag_4;
	}
	$('#package_content').html(result);
	$('#package_content').show();
	toggleLearn();
}

function hide_navi_icons(){
	$('#map').hide();
	$('#mirror').hide();
	$('.settings').hide();
	
	$('#sec_15').show();
	$('#back').show();
}

let gr_package_names = [];
let package_names;

function show_packages(num){
	for(var i=1; i <= num; i++){
		if(package_names[i-1]){
			$('#package_' + i).attr("src", 'img/package/' + package_names[i-1] + ".png");
		} else {
			$('#package_' + i).attr("src", 'img/package/' + i + ".png");
		}
		$('#package_' + i).show();
	}
}

function package_num(num){
	$('#current_pack').show();
	$('#current_pack').attr('src', $('#package_' + num).attr('src'));
	$('.package').hide();
	setPathsByPack(num);
	showGroupNames();
}

function setPaths(artist_type, package_num, genre){
		let songs_str = lang + '_' + year;
			audioPath = 'audio/' + lang + '/' + year + '/';
			imgPath = 'img/' + lang + '/' + year + '/';
		if(genre){
			songs_str += '_' + genre;
			audioPath += genre + '/';
			imgPath += genre + '/';
		}
		if(artist_type){
			songs_str += '_' + artist_type;
			audioPath += artist_type + '/';
			imgPath += artist_type + '/';
		}
		if(package_num){
			songs_str += '_' + package_num;
			audioPath += package_num + '/';
			imgPath += package_num + '/';
		}
		songs = generateSongIds(eval(songs_str));
		answers = songs.map(item=>item.group);
		finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
		$('#total').html(songs.length);
		shuffle(songs);
}

function setPathsByPack(num){
	let arr = generateSongIds(eval(lang + '_' + year + '_' + artist_type));
	songs = arr.filter(song => song.pack == num && !song.ignore);
	songs.forEach(song => {
		song.audioPath = 'audio/' + lang + '/' + year + '/' + artist_type + '/' + song.id;
		song.imgPath = 'img/' + lang + '/' + year + '/' + artist_type + '/' + song.group;
	});
	finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
	$('#total').html(songs.length);
	shuffle(songs);
}
	
function setMusicalAlphabet(){
	let result = [];
	let arr = generateSongIds(eval(lang + '_' + year + '_gr'));
	let arr_pack;
	audioPath = 'audio/' + lang + '/' + year + '/gr/';
	imgPath = 'img/' + lang + '/' + year + '/gr/';
	for(let i = 1; i <= gr_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Группа', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	arr = generateSongIds(eval(lang + '_' + year + '_m'));
	audioPath = 'audio/' + lang + '/' + year + '/m/';
	imgPath = 'img/' + lang + '/' + year + '/m/';
	for(let i = 1; i <= m_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Исполнитель', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	arr = generateSongIds(eval(lang + '_' + year + '_f'));
	audioPath = 'audio/' + lang + '/' + year + '/f/';
	imgPath = 'img/' + lang + '/' + year + '/f/';
	for(let i = 1; i <= f_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Исполнительница', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	result = result.flat();
	shuffle(result);
	songs = result.slice(0, 20);
	answers = songs.map(item=>item.group);
	finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
	$('#total').html(songs.length);
	showGroupNames();
}
	
function setMusicalAlphabetPack(arr, type, audioPath, imgPath){
	shuffle(arr);
	arr = arr.sort((a,b) => (a.group > b.group) ? 1 : ((b.group > a.group) ? -1 : 0));
	let group = arr[0].group;
	let result = [];
	result.push(arr[0]);
	for(let i = 1; i < arr.length; i++){
		if(group == arr[i].group){
			continue;
		} else {
			group = arr[i].group;
			result.push(arr[i]);
		}
	}
	result.forEach(song => {
		song.letter = Array.from(song.group)[0];
		song.type = type;
		song.audioPath = audioPath + song.id;
		song.imgPath = imgPath + song.group;
	});
	return result;
}

function generateSongIds(arr){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
	}
	return arr;
}

let back;
let expressMode = false;
let generateSongs;
let generateArr;
let generateAudioPath;
let generateImgPath;

function setup(){
	lang = 'en';
	year = '2000';
	artist_type = 'f';
	modeToggle = toggleArtist;
	setMedia = setAudio;
	rightAnswer = rightAnswer_RU;
	count_time();
	package_names = en_2000_f_icon;
	show_packages(package_names.length);
	document.body.scrollTop = document.documentElement.scrollTop = 0;
	useUrlParam();
}

let pack_num;
let year_url = 'https://sunquiz.netlify.app/2000';

function useUrlParam() {
	var url_string = window.location.href; 
	var url = new URL(url_string);
	pack_num = url.searchParams.get("pack");
	if(pack_num){
		package_num(pack_num);
	}
	back = back_to_browser;
}

function back_to_browser(){
	window.location.href = year_url;
}

function back_to_current_pack(){
	back = back_to_browser;
	$('#mapping_content').hide();
	$('#sec_15_hist').hide();
	song_stop();
	$('#map').show();
	package_num(pack_num);
}

function song_stop() {
	if(audio){
		audio.pause();
		audio = null;
	}
}