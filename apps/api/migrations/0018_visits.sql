CREATE TABLE `visits` (
	`day` text NOT NULL,
	`page` text NOT NULL,
	`source` text NOT NULL,
	`count` integer NOT NULL,
	PRIMARY KEY(`day`, `page`, `source`)
);
